import { useState, useMemo, useCallback } from "react";
import type { TaxFormData, TaxCalculationResult, Purchase } from "@/types/tax";
import { calculateTaxes } from "@/lib/tax-calculator";

const DEFAULT_FORM_DATA: TaxFormData = {
  activityType: "bic_services",
  annualRevenueHT: 35_000,
  isAcre: false,
  isFirstYear: false,
  useVersementLiberatoire: false,
  isSubjectToTva: false,
  numberOfParts: 1,
  purchases: [],
};

export interface TaxCalculationHook {
  formData: TaxFormData;
  results: TaxCalculationResult;
  updateField: <K extends keyof TaxFormData>(field: K, value: TaxFormData[K]) => void;
  addPurchase: (description: string, amountHT: number, tvaRate: number) => void;
  removePurchase: (id: string) => void;
  resetForm: () => void;
}

export function useTaxCalculation(): TaxCalculationHook {
  const [formData, setFormData] = useState<TaxFormData>(DEFAULT_FORM_DATA);

  const results = useMemo<TaxCalculationResult>(() => calculateTaxes(formData), [formData]);

  const updateField = useCallback(
    <K extends keyof TaxFormData>(field: K, value: TaxFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const addPurchase = useCallback(
    (description: string, amountHT: number, tvaRate: number) => {
      const newPurchase: Purchase = {
        id: crypto.randomUUID(),
        description,
        amountHT,
        tvaRate,
      };
      setFormData((prev) => ({
        ...prev,
        purchases: [...prev.purchases, newPurchase],
      }));
    },
    [],
  );

  const removePurchase = useCallback((id: string) => {
    setFormData((prev) => ({
      ...prev,
      purchases: prev.purchases.filter((p) => p.id !== id),
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData(DEFAULT_FORM_DATA);
  }, []);

  return { formData, results, updateField, addPurchase, removePurchase, resetForm };
}
