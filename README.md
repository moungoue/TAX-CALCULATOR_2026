# TAX-CALCULATOR_2026

> Application web de simulation fiscale pour auto-entrepreneurs français — calcul des charges, impôts et TVA en temps réel pour l'année 2025.

---

## Description détaillée

TAX-CALCULATOR_2026 est un outil interactif conçu pour aider les auto-entrepreneurs français à estimer précisément leur situation fiscale avant de se lancer ou en cours d'activité. L'application prend en compte les trois régimes principaux (BIC vente, BIC services, BNC) et calcule en temps réel les cotisations sociales URSSAF, l'impôt sur le revenu, la TVA collectée/déductible et la CFE.

L'outil intègre toutes les spécificités 2025 : les taux URSSAF à jour, le dispositif ACRE (réduction de 50 % des cotisations la première année), le versement libératoire de l'IR, les plafonds de franchise TVA, et une estimation de la CFE selon la tranche de chiffre d'affaires. L'utilisateur peut également saisir ses achats professionnels pour calculer la TVA déductible.

L'application est 100 % client-side (aucun serveur, aucune donnée envoyée) et fonctionne directement dans le navigateur.

---

## Stack technique

| Technologie | Version | Rôle |
|---|---|---|
| React | 18.3 | Interface utilisateur (composants, état) |
| TypeScript | 5.6 | Typage statique, sécurité du code |
| Vite | 6.0 | Bundler et serveur de développement |
| Tailwind CSS | 3.4 | Styles utilitaires |
| shadcn/ui | — | Composants UI (Radix UI + Tailwind) |
| Radix UI | 2.x | Primitives accessibles (Select, Switch, Tabs…) |
| Lucide React | 0.460 | Icônes SVG |

---

## Architecture du projet

```
tax-calculator/
├── src/
│   ├── types/
│   │   └── tax.ts              # Types TypeScript : ActivityType, TaxFormData, TaxCalculationResult, Purchase
│   ├── lib/
│   │   ├── constants.ts        # Tous les taux fiscaux 2025 (URSSAF, TVA, IR, ACRE, CFE) — source URSSAF
│   │   ├── tax-calculator.ts   # Moteur de calcul pur : calculateTaxes() → 4 fonctions internes
│   │   └── utils.ts            # Utilitaires : cn(), formatCurrency(), formatPercent()
│   ├── hooks/
│   │   └── useTaxCalculation.ts # Hook React : gère l'état du formulaire + calcul réactif via useMemo
│   ├── components/
│   │   ├── ui/                 # Composants shadcn/ui écrits manuellement (Button, Card, Input, Select…)
│   │   ├── layout/
│   │   │   └── Header.tsx      # En-tête de l'application
│   │   └── calculator/
│   │       ├── ActivitySelector.tsx  # Sélection du régime (BIC vente / BIC services / BNC)
│   │       ├── TaxForm.tsx           # Formulaire principal (CA, options, achats)
│   │       ├── PurchasesList.tsx     # Gestion des achats professionnels (TVA déductible)
│   │       └── ResultsDashboard.tsx  # Tableau de bord des résultats fiscaux
│   ├── App.tsx                 # Composant racine
│   └── main.tsx                # Point d'entrée React
├── index.html                  # Template HTML Vite
├── vite.config.ts              # Config Vite (alias @/ → ./src)
├── tailwind.config.js          # Config Tailwind
├── tsconfig.json               # Config TypeScript
└── package.json                # Dépendances et scripts
```

### Flux de données

```
TaxForm (saisie utilisateur)
  └─ useTaxCalculation (hook — useState + useMemo)
        ├─ calculateTaxes() → TaxCalculationResult
        └─ ResultsDashboard (affichage des résultats)
```

---

## Données fiscales intégrées (France 2025)

| Régime | Cotisations sociales | Versement libératoire IR | Abattement IR | Plafond CA | Franchise TVA |
|---|---|---|---|---|---|
| BIC vente | 12,3 % | 1,0 % | 71 % | 188 700 € | 85 000 € |
| BIC services | 21,2 % | 1,7 % | 50 % | 77 700 € | 37 500 € |
| BNC | 21,2 % | 2,2 % | 34 % | 77 700 € | 37 500 € |

- **ACRE** : −50 % sur les cotisations la 1re année
- **CFE** : exonérée l'année 1 et si CA < 5 000 € ; sinon estimée par fourchette
- **Barème IR 2025** : 0 % / 11 % / 30 % / 41 % / 45 %

---

## Prérequis

- [Node.js](https://nodejs.org/) v18 ou supérieur
- npm v9 ou supérieur

---

## Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/moungoue/TAX-CALCULATOR_2026.git

# 2. Aller dans le dossier
cd TAX-CALCULATOR_2026

# 3. Installer les dépendances
npm install

# 4. Lancer le serveur de développement
npm run dev
```

L'application est disponible sur **http://localhost:5173**

---

## Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Lance le serveur de développement Vite avec hot-reload |
| `npm run build` | Vérifie les types TypeScript + génère le build de production dans `dist/` |
| `npm run preview` | Sert le build de production localement |
| `npm run lint` | Lance ESLint sur tout le code source |

---

## Mettre à jour les taux fiscaux

Lorsque l'URSSAF publie de nouveaux taux, **modifier uniquement `src/lib/constants.ts`**.
Les constantes sont typées `Record<ActivityType, number>` — TypeScript signalera automatiquement tout oubli.

---

## Auteur

**MOUNGOUE NJIYEP GAETHAN KEVIN**
Diplômé en Systèmes Automatiques et Mobiles (SAM) — Paris-Saclay
Mastère Spécialisé en Robotique et Systèmes Mécatroniques

---

## Licence

Projet privé — tous droits réservés.
