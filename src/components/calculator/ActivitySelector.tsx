import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ACTIVITY_LABELS, ACTIVITY_DESCRIPTIONS, COTISATIONS_RATES, PLAFONDS_CA } from "@/lib/constants";
import type { ActivityType } from "@/types/tax";
import { formatCurrency } from "@/lib/utils";

interface ActivitySelectorProps {
  value: ActivityType;
  onChange: (value: ActivityType) => void;
}

export function ActivitySelector({ value, onChange }: ActivitySelectorProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="activity-select">Type d'activité</Label>
      <Select value={value} onValueChange={(v) => onChange(v as ActivityType)}>
        <SelectTrigger id="activity-select">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.entries(ACTIVITY_LABELS) as [ActivityType, string][]).map(([key, label]) => (
            <SelectItem key={key} value={key}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="rounded-md bg-muted p-3 text-xs text-muted-foreground space-y-1">
        <p>{ACTIVITY_DESCRIPTIONS[value]}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 font-medium text-foreground/80">
          <span>Cotisations : {COTISATIONS_RATES[value]} %</span>
          <span>Plafond CA : {formatCurrency(PLAFONDS_CA[value])}</span>
        </div>
      </div>
    </div>
  );
}
