import type {
  TaxFormData,
  TaxCalculationResult,
  CotisationsResult,
  IncomeTaxResult,
  TvaResult,
  CfeResult,
} from "@/types/tax";
import {
  COTISATIONS_RATES,
  FORMATION_RATES,
  VERSEMENT_LIBERATOIRE_RATES,
  ABATTEMENTS,
  ABATTEMENT_MIN,
  PLAFONDS_CA,
  TVA_FRANCHISE,
  TAX_BRACKETS,
  CFE_EXEMPTION_THRESHOLD,
  ACRE_REDUCTION,
} from "@/lib/constants";
import { clamp } from "@/lib/utils";

// ─── Cotisations sociales ──────────────────────────────────────────────────────

function computeCotisations(data: TaxFormData): CotisationsResult {
  const { activityType, annualRevenueHT, isAcre } = data;

  const baseRate = COTISATIONS_RATES[activityType] / 100;
  const formationProRate = FORMATION_RATES[activityType] / 100;

  const cotisationsBase = annualRevenueHT * baseRate;
  const multiplier = isAcre ? 1 - ACRE_REDUCTION : 1;
  const cotisationsAfterAcre = cotisationsBase * multiplier;
  const formationPro = annualRevenueHT * formationProRate;

  return {
    baseRate: COTISATIONS_RATES[activityType],
    cotisationsBase,
    cotisationsAfterAcre,
    formationProRate: FORMATION_RATES[activityType],
    formationPro,
    totalCotisations: cotisationsAfterAcre + formationPro,
    acreApplied: isAcre,
  };
}

// ─── Impôt sur le revenu ───────────────────────────────────────────────────────

function computeProgressiveTax(taxableIncome: number, numberOfParts: number): number {
  if (taxableIncome <= 0) return 0;
  const incomePerPart = taxableIncome / numberOfParts;
  let taxPerPart = 0;

  for (const bracket of TAX_BRACKETS) {
    if (incomePerPart <= bracket.min) break;
    const taxableInBracket = Math.min(incomePerPart, bracket.max) - bracket.min;
    taxPerPart += taxableInBracket * (bracket.rate / 100);
  }

  return taxPerPart * numberOfParts;
}

function computeIncomeTax(data: TaxFormData): IncomeTaxResult {
  const { activityType, annualRevenueHT, useVersementLiberatoire, numberOfParts } = data;

  if (useVersementLiberatoire) {
    const rate = VERSEMENT_LIBERATOIRE_RATES[activityType];
    return {
      method: "liberatoire",
      rate,
      abattementRate: 0,
      abattementAmount: 0,
      taxableIncome: annualRevenueHT,
      incomeTax: annualRevenueHT * (rate / 100),
    };
  }

  const abattementRate = ABATTEMENTS[activityType];
  const rawAbattement = annualRevenueHT * (abattementRate / 100);
  // L'abattement ne peut être inférieur à 305 €
  const abattementAmount = Math.max(rawAbattement, ABATTEMENT_MIN);
  const taxableIncome = Math.max(0, annualRevenueHT - abattementAmount);
  const incomeTax = computeProgressiveTax(taxableIncome, numberOfParts);

  return {
    method: "progressive",
    rate: 0,
    abattementRate,
    abattementAmount,
    taxableIncome,
    incomeTax,
  };
}

// ─── TVA ──────────────────────────────────────────────────────────────────────

function computeTva(data: TaxFormData): TvaResult {
  const { activityType, annualRevenueHT, isSubjectToTva, purchases } = data;
  const thresholds = TVA_FRANCHISE[activityType];

  let status: TvaResult["status"];
  if (isSubjectToTva || annualRevenueHT > thresholds.majore) {
    status = "subject_to_tva";
  } else if (annualRevenueHT > thresholds.normal) {
    status = "approaching_limit";
  } else {
    status = "franchise";
  }

  const progressPercent = clamp((annualRevenueHT / thresholds.normal) * 100, 0, 100);

  if (status !== "subject_to_tva") {
    return {
      status,
      thresholdNormal: thresholds.normal,
      thresholdMajore: thresholds.majore,
      progressPercent,
      tvaCollected: 0,
      tvaDeductible: 0,
      netTvaToPay: 0,
    };
  }

  // Lorsqu'assujetti à la TVA, la TVA collectée = CA HT × 20 % (taux standard)
  const tvaCollected = annualRevenueHT * 0.2;

  // TVA déductible = somme de la TVA payée sur les achats professionnels
  const tvaDeductible = purchases.reduce(
    (sum, p) => sum + p.amountHT * (p.tvaRate / 100),
    0,
  );

  return {
    status,
    thresholdNormal: thresholds.normal,
    thresholdMajore: thresholds.majore,
    progressPercent: 100,
    tvaCollected,
    tvaDeductible,
    netTvaToPay: Math.max(0, tvaCollected - tvaDeductible),
  };
}

// ─── CFE ──────────────────────────────────────────────────────────────────────

function computeCfe(data: TaxFormData): CfeResult {
  const { annualRevenueHT, isFirstYear } = data;

  if (isFirstYear) {
    return {
      isExempt: true,
      exemptionReason: "Première année d'activité (exonération automatique)",
      estimatedMin: 0,
      estimatedMax: 0,
    };
  }

  if (annualRevenueHT < CFE_EXEMPTION_THRESHOLD) {
    return {
      isExempt: true,
      exemptionReason: `Chiffre d'affaires inférieur à ${CFE_EXEMPTION_THRESHOLD.toLocaleString("fr-FR")} € (seuil d'exonération)`,
      estimatedMin: 0,
      estimatedMax: 0,
    };
  }

  // Cotisation minimum fixée par la commune — fourchette nationale indicative
  let estimatedMin = 200;
  let estimatedMax = 800;

  if (annualRevenueHT > 100_000) {
    estimatedMin = 700;
    estimatedMax = 2_800;
  } else if (annualRevenueHT > 50_000) {
    estimatedMin = 500;
    estimatedMax = 2_000;
  } else if (annualRevenueHT > 10_000) {
    estimatedMin = 300;
    estimatedMax = 1_200;
  }

  return {
    isExempt: false,
    exemptionReason: null,
    estimatedMin,
    estimatedMax,
  };
}

// ─── Point d'entrée principal ─────────────────────────────────────────────────

export function calculateTaxes(data: TaxFormData): TaxCalculationResult {
  const plafondCa = PLAFONDS_CA[data.activityType];
  const isAbovePlafond = data.annualRevenueHT > plafondCa;
  const plafondProgressPercent = clamp((data.annualRevenueHT / plafondCa) * 100, 0, 100);

  const cotisations = computeCotisations(data);
  const incomeTax = computeIncomeTax(data);
  const tva = computeTva(data);
  const cfe = computeCfe(data);

  // Pour le total, on utilise le milieu de la fourchette CFE pour l'estimation
  const cfeEstimate = cfe.isExempt
    ? 0
    : Math.round((cfe.estimatedMin + cfe.estimatedMax) / 2);

  const totalCharges =
    cotisations.totalCotisations +
    incomeTax.incomeTax +
    tva.netTvaToPay +
    cfeEstimate;

  const netIncome = data.annualRevenueHT - totalCharges;
  const effectiveTaxRate =
    data.annualRevenueHT > 0 ? (totalCharges / data.annualRevenueHT) * 100 : 0;

  return {
    ca: data.annualRevenueHT,
    activityType: data.activityType,
    plafondCa,
    isAbovePlafond,
    plafondProgressPercent,
    cotisations,
    incomeTax,
    tva,
    cfe,
    totalCharges,
    netIncome,
    effectiveTaxRate,
  };
}
