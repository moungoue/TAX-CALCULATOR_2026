import type { ActivityType } from "@/types/tax";

// ─── Labels ────────────────────────────────────────────────────────────────────

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  bic_vente: "Vente de marchandises (BIC)",
  bic_services: "Prestations de services (BIC)",
  bnc: "Professions libérales (BNC)",
};

export const ACTIVITY_DESCRIPTIONS: Record<ActivityType, string> = {
  bic_vente:
    "Achat-revente de marchandises, vente de denrées à consommer sur place, hébergement (hôtel, chambres d'hôtes…)",
  bic_services:
    "Prestations de services artisanales ou commerciales (coiffeur, plombier, restaurateur, consultant…)",
  bnc: "Professions libérales réglementées ou non réglementées (médecin, avocat, graphiste, formateur…)",
};

// ─── Cotisations sociales — taux 2025 (source URSSAF) ──────────────────────────

export const COTISATIONS_RATES: Record<ActivityType, number> = {
  bic_vente: 12.3,
  bic_services: 21.2,
  bnc: 21.2,
};

// Contribution à la formation professionnelle (CFP)
export const FORMATION_RATES: Record<ActivityType, number> = {
  bic_vente: 0.1,
  bic_services: 0.2,
  bnc: 0.2,
};

// ─── ACRE — Aide à la création/reprise d'entreprise ────────────────────────────

/** Réduction de 50 % sur les cotisations sociales la 1re année */
export const ACRE_REDUCTION = 0.5;

// ─── Versement libératoire de l'IR — taux 2025 ────────────────────────────────

export const VERSEMENT_LIBERATOIRE_RATES: Record<ActivityType, number> = {
  bic_vente: 1.0,
  bic_services: 1.7,
  bnc: 2.2,
};

// ─── Abattements forfaitaires (régime progressif) ─────────────────────────────

export const ABATTEMENTS: Record<ActivityType, number> = {
  bic_vente: 71,
  bic_services: 50,
  bnc: 34,
};

// ─── Plafonds du régime micro-entrepreneur 2025 ────────────────────────────────

export const PLAFONDS_CA: Record<ActivityType, number> = {
  bic_vente: 188_700,
  bic_services: 77_700,
  bnc: 77_700,
};

// ─── TVA — seuils franchise en base 2025 ──────────────────────────────────────

export const TVA_FRANCHISE: Record<ActivityType, { normal: number; majore: number }> = {
  bic_vente: { normal: 85_000, majore: 93_500 },
  bic_services: { normal: 37_500, majore: 41_250 },
  bnc: { normal: 37_500, majore: 41_250 },
};

/** Taux standard de TVA en France */
export const TVA_RATES = [
  { label: "20 % (taux normal)", value: 20 },
  { label: "10 % (taux intermédiaire)", value: 10 },
  { label: "5,5 % (taux réduit)", value: 5.5 },
  { label: "2,1 % (taux particulier)", value: 2.1 },
];

// ─── CFE — Cotisation Foncière des Entreprises ─────────────────────────────────

/** Seuil d'exonération de CFE si CA < 5 000 € */
export const CFE_EXEMPTION_THRESHOLD = 5_000;

// ─── Barème progressif de l'IR 2025 (revenus 2024) ────────────────────────────

export const TAX_BRACKETS = [
  { min: 0, max: 11_497, rate: 0 },
  { min: 11_497, max: 29_315, rate: 11 },
  { min: 29_315, max: 83_823, rate: 30 },
  { min: 83_823, max: 180_294, rate: 41 },
  { min: 180_294, max: Infinity, rate: 45 },
];

/** Abattement minimum garanti */
export const ABATTEMENT_MIN = 305;
