export const ACTIVITY_TYPES = {
  BIC_VENTE: "bic_vente",
  BIC_SERVICES: "bic_services",
  BNC: "bnc",
} as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[keyof typeof ACTIVITY_TYPES];

export interface Purchase {
  id: string;
  description: string;
  amountHT: number;
  tvaRate: number; // 20, 10, 5.5, 2.1
}

export interface TaxFormData {
  activityType: ActivityType;
  annualRevenueHT: number;
  isAcre: boolean;
  isFirstYear: boolean;
  useVersementLiberatoire: boolean;
  isSubjectToTva: boolean;
  numberOfParts: number;
  purchases: Purchase[];
}

export interface CotisationsResult {
  baseRate: number;
  cotisationsBase: number;
  cotisationsAfterAcre: number;
  formationProRate: number;
  formationPro: number;
  totalCotisations: number;
  acreApplied: boolean;
}

export interface IncomeTaxResult {
  method: "liberatoire" | "progressive";
  rate: number;
  abattementRate: number;
  abattementAmount: number;
  taxableIncome: number;
  incomeTax: number;
}

export type TvaStatus = "franchise" | "approaching_limit" | "subject_to_tva";

export interface TvaResult {
  status: TvaStatus;
  thresholdNormal: number;
  thresholdMajore: number;
  progressPercent: number;
  tvaCollected: number;
  tvaDeductible: number;
  netTvaToPay: number;
}

export interface CfeResult {
  isExempt: boolean;
  exemptionReason: string | null;
  estimatedMin: number;
  estimatedMax: number;
}

export interface TaxCalculationResult {
  ca: number;
  activityType: ActivityType;
  plafondCa: number;
  isAbovePlafond: boolean;
  plafondProgressPercent: number;
  cotisations: CotisationsResult;
  incomeTax: IncomeTaxResult;
  tva: TvaResult;
  cfe: CfeResult;
  totalCharges: number;
  netIncome: number;
  effectiveTaxRate: number;
}
