import { useState } from "react";
import { PlusCircle, Trash2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import type { Purchase } from "@/types/tax";
import { TVA_RATES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

interface PurchasesListProps {
  purchases: Purchase[];
  onAdd: (description: string, amountHT: number, tvaRate: number) => void;
  onRemove: (id: string) => void;
}

const EMPTY_FORM = { description: "", amountHT: "", tvaRate: "20" };

export function PurchasesList({ purchases, onAdd, onRemove }: PurchasesListProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);

  const totalTvaDeductible = purchases.reduce(
    (sum, p) => sum + p.amountHT * (p.tvaRate / 100),
    0,
  );

  function handleAdd() {
    const amountHT = parseFloat(form.amountHT);
    const tvaRate = parseFloat(form.tvaRate);

    if (!form.description.trim()) {
      setError("Veuillez saisir une description.");
      return;
    }
    if (isNaN(amountHT) || amountHT <= 0) {
      setError("Montant HT invalide.");
      return;
    }

    onAdd(form.description.trim(), amountHT, tvaRate);
    setForm(EMPTY_FORM);
    setError(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Achats professionnels déductibles</span>
        <Badge variant="info" className="ml-auto">
          TVA récupérable
        </Badge>
      </div>

      <p className="text-xs text-muted-foreground">
        Renseignez vos achats HT pour calculer la TVA déductible. Seule la TVA payée sur des
        dépenses professionnelles est récupérable.
      </p>

      {/* Formulaire d'ajout */}
      <div className="rounded-md border bg-muted/30 p-3 space-y-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_auto]">
          <div>
            <Label className="text-xs">Description</Label>
            <Input
              placeholder="Ex : Ordinateur portable"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
          </div>
          <div>
            <Label className="text-xs">Montant HT (€)</Label>
            <Input
              type="number"
              placeholder="0"
              min="0"
              step="0.01"
              value={form.amountHT}
              onChange={(e) => setForm((f) => ({ ...f, amountHT: e.target.value }))}
              className="w-28"
            />
          </div>
          <div>
            <Label className="text-xs">Taux TVA</Label>
            <Select
              value={form.tvaRate}
              onValueChange={(v) => setForm((f) => ({ ...f, tvaRate: v }))}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TVA_RATES.map((r) => (
                  <SelectItem key={r.value} value={String(r.value)}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}

        <Button size="sm" onClick={handleAdd} className="w-full sm:w-auto">
          <PlusCircle className="h-4 w-4" />
          Ajouter l'achat
        </Button>
      </div>

      {/* Liste des achats */}
      {purchases.length > 0 && (
        <div className="space-y-2">
          {purchases.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-md border bg-background px-3 py-2 text-sm"
            >
              <div className="min-w-0 flex-1">
                <span className="block truncate font-medium">{p.description}</span>
                <span className="text-xs text-muted-foreground">
                  {formatCurrency(p.amountHT)} HT · TVA {p.tvaRate} % →{" "}
                  <span className="font-medium text-green-700">
                    {formatCurrency(p.amountHT * (p.tvaRate / 100))} récupérables
                  </span>
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="ml-2 h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                onClick={() => onRemove(p.id)}
                aria-label="Supprimer"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <Separator />

          <div className="flex justify-between text-sm font-semibold">
            <span>TVA déductible totale</span>
            <span className="text-green-700">{formatCurrency(totalTvaDeductible)}</span>
          </div>
        </div>
      )}

      {purchases.length === 0 && (
        <p className="text-center text-xs text-muted-foreground py-2">
          Aucun achat renseigné. Ajoutez vos dépenses professionnelles pour optimiser votre TVA.
        </p>
      )}
    </div>
  );
}
