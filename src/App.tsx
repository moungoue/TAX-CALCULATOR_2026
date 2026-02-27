import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/layout/Header";
import { TaxForm } from "@/components/calculator/TaxForm";
import { ResultsDashboard } from "@/components/calculator/ResultsDashboard";
import { useTaxCalculation } from "@/hooks/useTaxCalculation";

export default function App() {
  const { formData, results, updateField, addPurchase, removePurchase, resetForm } =
    useTaxCalculation();

  return (
    <TooltipProvider delayDuration={300}>
      <div className="min-h-screen bg-gray-50">
        <Header />

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[420px_1fr]">
            {/* Colonne gauche — Formulaire */}
            <aside className="lg:sticky lg:top-6 lg:self-start">
              <TaxForm
                formData={formData}
                onUpdate={updateField}
                onAddPurchase={addPurchase}
                onRemovePurchase={removePurchase}
                onReset={resetForm}
              />
            </aside>

            {/* Colonne droite — Résultats */}
            <section>
              <ResultsDashboard results={results} />
            </section>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
