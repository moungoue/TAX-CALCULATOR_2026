# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start Vite dev server → http://localhost:5173
npm run build      # TypeScript check + production build (dist/)
npm run preview    # Serve the production build locally
npm run lint       # ESLint
```

> **Windows note:** Node.js is installed at
> `C:\Users\kevin\AppData\Local\Microsoft\WinGet\Packages\OpenJS.NodeJS.LTS_Microsoft.Winget.Source_8wekyb3d8bbwe\node-v24.14.0-win-x64`
> It is NOT in the bash PATH. Run commands in PowerShell, or prefix bash commands with:
> `export PATH="/c/Users/kevin/AppData/Local/Microsoft/WinGet/Packages/OpenJS.NodeJS.LTS_Microsoft.Winget.Source_8wekyb3d8bbwe/node-v24.14.0-win-x64:$PATH"`

There are no tests configured. Use `npm run build` as the correctness check (tsc + vite).

## Architecture

**Stack:** Vite 6 + React 18 + TypeScript 5.6 + Tailwind CSS 3.4 + shadcn/ui (Radix UI).
Path alias `@/` → `./src/`.
All shadcn/ui components are written manually in `src/components/ui/` — do not run `npx shadcn@latest add`, it will overwrite them.

### Data flow

```
TaxForm (inputs)
  └─ useTaxCalculation (hook — useState + useMemo)
        ├─ calculateTaxes() → TaxCalculationResult
        └─ ResultsDashboard (display)
```

`useTaxCalculation` in `src/hooks/useTaxCalculation.ts` owns all form state (`TaxFormData`) and exposes `updateField`, `addPurchase`, `removePurchase`, `resetForm`. The calculation is pure and runs synchronously via `useMemo` on every state change.

### Tax calculation engine (`src/lib/tax-calculator.ts`)

Single exported function: `calculateTaxes(data: TaxFormData): TaxCalculationResult`.
Internally calls four pure functions: `computeCotisations`, `computeIncomeTax`, `computeTva`, `computeCfe`.
**All rates and thresholds live exclusively in `src/lib/constants.ts`** — never hardcode fiscal values elsewhere.

### Fiscal data (France 2025 — source URSSAF)

| | BIC vente | BIC services | BNC |
|---|---|---|---|
| Cotisations sociales | 12.3 % | 21.2 % | 21.2 % |
| Formation pro (CFP) | 0.1 % | 0.2 % | 0.2 % |
| Versement libératoire IR | 1.0 % | 1.7 % | 2.2 % |
| Abattement IR progressif | 71 % | 50 % | 34 % |
| Plafond CA | 188 700 € | 77 700 € | 77 700 € |
| TVA franchise (normal) | 85 000 € | 37 500 € | 37 500 € |
| TVA franchise (majoré) | 93 500 € | 41 250 € | 41 250 € |

- **ACRE:** −50 % sur cotisations la 1re année (`ACRE_REDUCTION = 0.5`)
- **CFE:** exonéré an 1 et si CA < 5 000 €; sinon estimation par fourchette locale
- **Barème IR 2025:** 0 % / 11 % / 30 % / 41 % / 45 % (tranches dans `TAX_BRACKETS`)
- **Abattement minimum:** 305 € (`ABATTEMENT_MIN`)
- TVA collectée calculée à 20 % (taux standard); les achats dans `purchases[]` déterminent la TVA déductible

### Key types (`src/types/tax.ts`)

- `ActivityType` — union `"bic_vente" | "bic_services" | "bnc"`
- `TaxFormData` — all user inputs (revenue, flags, purchases array)
- `TaxCalculationResult` — full output tree (cotisations, incomeTax, tva, cfe sub-objects)
- `Purchase` — `{ id, description, amountHT, tvaRate }`

### Updating fiscal rates

When URSSAF publishes new rates, update only `src/lib/constants.ts`. The constants are typed as `Record<ActivityType, number>` so TypeScript will catch any missing activity type. Always add a comment with the year and source.
