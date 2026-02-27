import { Info, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ActivitySelector } from "./ActivitySelector";
import { PurchasesList } from "./PurchasesList";
import type { TaxFormData, ActivityType } from "@/types/tax";
import { TVA_FRANCHISE, VERSEMENT_LIBERATOIRE_RATES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

interface TaxFormProps {
  formData: TaxFormData;
  onUpdate: <K extends keyof TaxFormData>(field: K, value: TaxFormData[K]) => void;
  onAddPurchase: (description: string, amountHT: number, tvaRate: number) => void;
  onRemovePurchase: (id: string) => void;
  onReset: () => void;
}

function InfoIcon({ content }: { content: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Info className="inline-block h-3.5 w-3.5 cursor-help text-muted-foreground" />
      </TooltipTrigger>
      <TooltipContent className="max-w-[260px] text-xs">{content}</TooltipContent>
    </Tooltip>
  );
}

interface SwitchRowProps {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  badge?: string;
}

function SwitchRow({ id, label, hint, checked, onCheckedChange, badge }: SwitchRowProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5">
          <Label htmlFor={id} className="cursor-pointer font-medium">
            {label}
          </Label>
          {badge && <Badge variant="success" className="text-[10px] py-0">{badge}</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export function TaxForm({
  formData,
  onUpdate,
  onAddPurchase,
  onRemovePurchase,
  onReset,
}: TaxFormProps) {
  const tvaThresholds = TVA_FRANCHISE[formData.activityType];

  const handleActivityChange = (value: ActivityType) => {
    onUpdate("activityType", value);
    // Reset TVA assujettissement si changement de catégorie
    onUpdate("isSubjectToTva", false);
  };

  return (
    <div className="space-y-4">
      {/* Activité */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Type d'activité</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivitySelector value={formData.activityType} onChange={handleActivityChange} />
        </CardContent>
      </Card>

      {/* Chiffre d'affaires */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Chiffre d'affaires annuel</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="revenue">
              Montant HT (€){" "}
              <InfoIcon content="Saisissez votre chiffre d'affaires hors taxes prévu ou réalisé sur l'année civile." />
            </Label>
            <div className="relative">
              <Input
                id="revenue"
                type="number"
                min="0"
                max="500000"
                step="100"
                value={formData.annualRevenueHT || ""}
                onChange={(e) => onUpdate("annualRevenueHT", parseFloat(e.target.value) || 0)}
                className="pr-8"
                placeholder="0"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                €
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <SwitchRow
              id="isFirstYear"
              label="Première année d'activité"
              hint="Exonération automatique de CFE la 1re année."
              checked={formData.isFirstYear}
              onCheckedChange={(v) => {
                onUpdate("isFirstYear", v);
                if (v) onUpdate("isAcre", false);
              }}
            />

            <SwitchRow
              id="isAcre"
              label="Bénéficiaire de l'ACRE"
              hint="Réduction de 50 % sur les cotisations sociales la 1re année (demande dans les 45 jours)."
              checked={formData.isAcre}
              onCheckedChange={(v) => onUpdate("isAcre", v)}
              badge="−50 % cotisations"
            />
          </div>
        </CardContent>
      </Card>

      {/* Options fiscales */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Options fiscales</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <SwitchRow
            id="versementLiberatoire"
            label="Versement libératoire de l'IR"
            hint={`Taux fixe de ${VERSEMENT_LIBERATOIRE_RATES[formData.activityType]} % sur le CA au lieu du barème progressif. Eligible si revenu fiscal N−2 < 27 478 € / part.`}
            checked={formData.useVersementLiberatoire}
            onCheckedChange={(v) => onUpdate("useVersementLiberatoire", v)}
          />

          {!formData.useVersementLiberatoire && (
            <div className="space-y-2">
              <Label htmlFor="parts">
                Nombre de parts fiscales{" "}
                <InfoIcon content="Quotient familial : 1 part pour célibataire, 2 pour couple marié/pacsé, +0,5 par enfant." />
              </Label>
              <Input
                id="parts"
                type="number"
                min="1"
                max="10"
                step="0.5"
                value={formData.numberOfParts}
                onChange={(e) =>
                  onUpdate("numberOfParts", Math.max(1, parseFloat(e.target.value) || 1))
                }
                className="w-24"
              />
            </div>
          )}

          <Separator />

          {/* TVA */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Régime TVA</span>
              <InfoIcon content="Par défaut, les auto-entrepreneurs bénéficient de la franchise en base de TVA. Vous pouvez opter pour l'assujettissement volontaire." />
            </div>

            <div className="rounded-md bg-muted/40 p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span>Seuil franchise :</span>
                <span className="font-medium">{formatCurrency(tvaThresholds.normal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Seuil majoré :</span>
                <span className="font-medium">{formatCurrency(tvaThresholds.majore)}</span>
              </div>
            </div>

            {formData.annualRevenueHT > tvaThresholds.majore ? (
              <Alert variant="destructive">
                <AlertDescription>
                  Votre CA dépasse le seuil majoré ({formatCurrency(tvaThresholds.majore)}). Vous
                  êtes automatiquement assujetti à la TVA dès le 1er du mois de dépassement.
                </AlertDescription>
              </Alert>
            ) : (
              <SwitchRow
                id="isSubjectToTva"
                label="Option pour la TVA (assujettissement volontaire)"
                hint="Utile si vos clients sont des entreprises ou si vous avez de gros investissements à récupérer."
                checked={formData.isSubjectToTva}
                onCheckedChange={(v) => onUpdate("isSubjectToTva", v)}
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Achats pour TVA */}
      {(formData.isSubjectToTva || formData.annualRevenueHT > tvaThresholds.majore) && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Achats professionnels</CardTitle>
          </CardHeader>
          <CardContent>
            <PurchasesList
              purchases={formData.purchases}
              onAdd={onAddPurchase}
              onRemove={onRemovePurchase}
            />
          </CardContent>
        </Card>
      )}

      {/* Reset */}
      <Button variant="outline" size="sm" className="w-full" onClick={onReset}>
        <RotateCcw className="h-4 w-4" />
        Réinitialiser le formulaire
      </Button>
    </div>
  );
}
