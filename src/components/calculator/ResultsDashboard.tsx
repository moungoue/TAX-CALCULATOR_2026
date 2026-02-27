import {
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Info,
  Building2,
  Receipt,
  Percent,
  Landmark,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { TaxCalculationResult } from "@/types/tax";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";
import { ACTIVITY_LABELS } from "@/lib/constants";

interface ResultsDashboardProps {
  results: TaxCalculationResult;
}

// ─── Composant ligne de détail ─────────────────────────────────────────────────

function DetailRow({
  label,
  value,
  sub,
  highlight,
  negative,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  negative?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-2 py-2",
        highlight && "font-semibold",
      )}
    >
      <div className="min-w-0 flex-1">
        <span className="text-sm">{label}</span>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
      <span
        className={cn(
          "shrink-0 text-sm",
          negative && "text-destructive",
          highlight && !negative && "text-primary",
        )}
      >
        {value}
      </span>
    </div>
  );
}

// ─── Carte métrique ────────────────────────────────────────────────────────────

function MetricCard({
  title,
  value,
  sub,
  icon: Icon,
  variant = "default",
}: {
  title: string;
  value: string;
  sub?: string;
  icon: React.ElementType;
  variant?: "default" | "success" | "destructive" | "warning";
}) {
  const colorMap = {
    default: "text-foreground",
    success: "text-green-700",
    destructive: "text-destructive",
    warning: "text-amber-700",
  };

  const bgMap = {
    default: "bg-muted",
    success: "bg-green-50 border-green-200",
    destructive: "bg-red-50 border-red-200",
    warning: "bg-amber-50 border-amber-200",
  };

  return (
    <Card className={cn("border", bgMap[variant])}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className={cn("mt-1 text-xl font-bold", colorMap[variant])}>{value}</p>
            {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
          </div>
          <div className={cn("rounded-md p-2", variant === "default" ? "bg-background" : "bg-white/60")}>
            <Icon className={cn("h-4 w-4", colorMap[variant])} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Dashboard principal ───────────────────────────────────────────────────────

export function ResultsDashboard({ results }: ResultsDashboardProps) {
  const { cotisations, incomeTax, tva, cfe } = results;

  const tvaStatusConfig = {
    franchise: { label: "Franchise TVA", variant: "success" as const },
    approaching_limit: { label: "Approche du seuil TVA", variant: "warning" as const },
    subject_to_tva: { label: "Assujetti à la TVA", variant: "info" as const },
  };

  const tvaBadge = tvaStatusConfig[tva.status];

  return (
    <div className="space-y-4">
      {/* Alertes */}
      {results.isAbovePlafond && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Plafond auto-entrepreneur dépassé</AlertTitle>
          <AlertDescription>
            Votre CA de {formatCurrency(results.ca)} dépasse le plafond de{" "}
            {formatCurrency(results.plafondCa)} pour les{" "}
            {ACTIVITY_LABELS[results.activityType]}. Si ce dépassement persiste 2 années
            consécutives, vous perdez le régime micro-entrepreneur.
          </AlertDescription>
        </Alert>
      )}

      {tva.status === "approaching_limit" && (
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Seuil de TVA dépassé</AlertTitle>
          <AlertDescription>
            Votre CA dépasse {formatCurrency(tva.thresholdNormal)}. Si vous dépassez{" "}
            {formatCurrency(tva.thresholdMajore)} cette année, vous serez redevable de la TVA
            à partir du 1er du mois de dépassement.
          </AlertDescription>
        </Alert>
      )}

      {/* Métriques principales */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          title="Revenu net estimé"
          value={formatCurrency(results.netIncome)}
          sub="après toutes charges"
          icon={TrendingUp}
          variant={results.netIncome > 0 ? "success" : "destructive"}
        />
        <MetricCard
          title="Total charges"
          value={formatCurrency(results.totalCharges)}
          sub="cotisations + IR + TVA + CFE"
          icon={TrendingDown}
          variant="warning"
        />
        <MetricCard
          title="Taux effectif global"
          value={formatPercent(results.effectiveTaxRate)}
          sub="charges / CA brut"
          icon={Percent}
          variant={results.effectiveTaxRate > 50 ? "destructive" : "default"}
        />
        <MetricCard
          title="Statut TVA"
          value={tvaBadge.label}
          icon={Receipt}
        />
      </div>

      {/* Jauge plafond CA */}
      <Card>
        <CardContent className="p-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Progression vers le plafond</span>
            <span className="text-muted-foreground">
              {formatCurrency(results.ca)} / {formatCurrency(results.plafondCa)}
            </span>
          </div>
          <Progress
            value={results.plafondProgressPercent}
            indicatorClassName={
              results.isAbovePlafond
                ? "bg-destructive"
                : results.plafondProgressPercent > 80
                  ? "bg-amber-500"
                  : "bg-primary"
            }
          />
          <p className="text-xs text-muted-foreground">
            {results.plafondProgressPercent.toFixed(0)} % du plafond {ACTIVITY_LABELS[results.activityType]}
          </p>
        </CardContent>
      </Card>

      {/* Détails par onglet */}
      <Tabs defaultValue="resume">
        <TabsList className="w-full">
          <TabsTrigger value="resume" className="flex-1">
            Résumé
          </TabsTrigger>
          <TabsTrigger value="cotisations" className="flex-1">
            Cotisations
          </TabsTrigger>
          <TabsTrigger value="impot" className="flex-1">
            Impôt
          </TabsTrigger>
          <TabsTrigger value="tva" className="flex-1">
            TVA
          </TabsTrigger>
          <TabsTrigger value="cfe" className="flex-1">
            CFE
          </TabsTrigger>
        </TabsList>

        {/* ── Résumé ── */}
        <TabsContent value="resume">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Décomposition des charges</CardTitle>
              <CardDescription>
                Toutes les charges estimées sur votre CA de {formatCurrency(results.ca)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              <DetailRow
                label="Chiffre d'affaires HT"
                value={formatCurrency(results.ca)}
                highlight
              />
              <Separator />
              <DetailRow
                label="Cotisations sociales"
                value={`− ${formatCurrency(cotisations.totalCotisations)}`}
                sub={`${cotisations.baseRate} %${cotisations.acreApplied ? " (ACRE : −50 %)" : ""} + CFP ${cotisations.formationProRate} %`}
                negative
              />
              <DetailRow
                label="Impôt sur le revenu"
                value={`− ${formatCurrency(incomeTax.incomeTax)}`}
                sub={
                  incomeTax.method === "liberatoire"
                    ? `Versement libératoire ${incomeTax.rate} %`
                    : `Barème progressif — abattement ${incomeTax.abattementRate} %`
                }
                negative
              />
              {tva.netTvaToPay > 0 && (
                <DetailRow
                  label="TVA nette à reverser"
                  value={`− ${formatCurrency(tva.netTvaToPay)}`}
                  sub={`Collectée ${formatCurrency(tva.tvaCollected)} − Déductible ${formatCurrency(tva.tvaDeductible)}`}
                  negative
                />
              )}
              {!cfe.isExempt && (
                <DetailRow
                  label="CFE (estimation)"
                  value={`− ${formatCurrency((cfe.estimatedMin + cfe.estimatedMax) / 2)}`}
                  sub={`Fourchette : ${formatCurrency(cfe.estimatedMin)} – ${formatCurrency(cfe.estimatedMax)}`}
                  negative
                />
              )}
              <Separator />
              <DetailRow
                label="Revenu net estimé"
                value={formatCurrency(results.netIncome)}
                highlight
              />
              <DetailRow
                label="Taux de charges effectif"
                value={formatPercent(results.effectiveTaxRate)}
                sub="total charges / CA"
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Cotisations ── */}
        <TabsContent value="cotisations">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-base">Cotisations sociales URSSAF</CardTitle>
              </div>
              <CardDescription>
                Calculées sur le chiffre d'affaires brut HT. Aucune déduction de charges réelles
                possible dans le régime micro.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              <DetailRow
                label={`Cotisations de base (${cotisations.baseRate} % du CA)`}
                value={formatCurrency(cotisations.cotisationsBase)}
              />
              {cotisations.acreApplied && (
                <DetailRow
                  label="Réduction ACRE (−50 %)"
                  value={`− ${formatCurrency(cotisations.cotisationsBase - cotisations.cotisationsAfterAcre)}`}
                  sub="Valable la 1re année d'activité"
                  negative
                />
              )}
              <DetailRow
                label={`Contribution formation pro (${cotisations.formationProRate} %)`}
                value={formatCurrency(cotisations.formationPro)}
              />
              <Separator />
              <DetailRow
                label="Total cotisations"
                value={formatCurrency(cotisations.totalCotisations)}
                highlight
              />
              <DetailRow
                label="Taux réel sur le CA"
                value={formatPercent((cotisations.totalCotisations / results.ca) * 100)}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Impôt ── */}
        <TabsContent value="impot">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Landmark className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-base">Impôt sur le revenu</CardTitle>
              </div>
              <CardDescription>
                {incomeTax.method === "liberatoire"
                  ? "Versement libératoire : taux fixe payé mensuellement ou trimestriellement avec les cotisations."
                  : "Barème progressif : déclaration annuelle avec abattement forfaitaire."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {incomeTax.method === "liberatoire" ? (
                <>
                  <DetailRow
                    label="Chiffre d'affaires imposable"
                    value={formatCurrency(results.ca)}
                  />
                  <DetailRow
                    label={`Taux versement libératoire (${incomeTax.rate} %)`}
                    value={formatCurrency(incomeTax.incomeTax)}
                    highlight
                    negative
                  />
                </>
              ) : (
                <>
                  <DetailRow
                    label="Chiffre d'affaires HT"
                    value={formatCurrency(results.ca)}
                  />
                  <DetailRow
                    label={`Abattement forfaitaire (${incomeTax.abattementRate} %)`}
                    value={`− ${formatCurrency(incomeTax.abattementAmount)}`}
                    sub="Minimum garanti : 305 €"
                    negative
                  />
                  <DetailRow
                    label="Revenu imposable net"
                    value={formatCurrency(incomeTax.taxableIncome)}
                  />
                  <Separator />
                  <DetailRow
                    label="Impôt (barème progressif)"
                    value={formatCurrency(incomeTax.incomeTax)}
                    highlight
                    negative
                  />
                  <p className="text-xs text-muted-foreground pt-1">
                    * Estimation basée sur {results.ca > 0 ? "1" : "—"} part(s) fiscale(s).
                    N'inclut pas les autres revenus du foyer. Consultez votre espace impots.gouv.fr.
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── TVA ── */}
        <TabsContent value="tva">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-base">Taxe sur la Valeur Ajoutée</CardTitle>
              </div>
              <CardDescription>
                Franchise en base art. 293 B CGI — mention obligatoire sur les factures si
                applicable.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant={tvaBadge.variant}>{tvaBadge.label}</Badge>
              </div>

              {tva.status === "franchise" && (
                <Alert variant="success">
                  <CheckCircle className="h-4 w-4" />
                  <AlertTitle>Franchise en base de TVA</AlertTitle>
                  <AlertDescription>
                    Vous ne facturez pas de TVA. Mentions obligatoires sur vos factures :
                    «&nbsp;TVA non applicable — art. 293 B du CGI&nbsp;». Vous ne récupérez pas la TVA sur
                    vos achats.
                  </AlertDescription>
                </Alert>
              )}

              {tva.status === "approaching_limit" && (
                <>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span>CA vs seuil de franchise</span>
                      <span>
                        {formatCurrency(results.ca)} / {formatCurrency(tva.thresholdNormal)}
                      </span>
                    </div>
                    <Progress
                      value={tva.progressPercent}
                      indicatorClassName="bg-amber-500"
                    />
                  </div>
                  <DetailRow
                    label="Seuil franchise (normal)"
                    value={formatCurrency(tva.thresholdNormal)}
                  />
                  <DetailRow
                    label="Seuil majoré (TVA dès dépassement)"
                    value={formatCurrency(tva.thresholdMajore)}
                  />
                </>
              )}

              {tva.status === "subject_to_tva" && (
                <div className="space-y-1">
                  <DetailRow
                    label="TVA collectée (20 % du CA HT)"
                    value={formatCurrency(tva.tvaCollected)}
                  />
                  <DetailRow
                    label="TVA déductible (achats pro)"
                    value={`− ${formatCurrency(tva.tvaDeductible)}`}
                    negative
                  />
                  <Separator />
                  <DetailRow
                    label="TVA nette à reverser"
                    value={formatCurrency(tva.netTvaToPay)}
                    highlight
                    negative
                  />
                  <p className="text-xs text-muted-foreground pt-1">
                    * Le taux de 20 % est le taux standard. Certaines activités bénéficient de
                    taux réduits (10 %, 5,5 %, 2,1 %). Les déclarations TVA sont mensuelles ou
                    trimestrielles.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── CFE ── */}
        <TabsContent value="cfe">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-base">Cotisation Foncière des Entreprises</CardTitle>
              </div>
              <CardDescription>
                Impôt local basé sur la valeur locative des locaux. Montant fixé par votre commune.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {cfe.isExempt ? (
                <Alert variant="success">
                  <CheckCircle className="h-4 w-4" />
                  <AlertTitle>Exonération de CFE</AlertTitle>
                  <AlertDescription>{cfe.exemptionReason}</AlertDescription>
                </Alert>
              ) : (
                <>
                  <Alert variant="info">
                    <Info className="h-4 w-4" />
                    <AlertTitle>CFE due à partir de la 2e année</AlertTitle>
                    <AlertDescription>
                      Le montant exact dépend de votre commune et de votre situation (locaux
                      utilisés, domiciliation…). Consultez votre avis CFE sur impots.gouv.fr.
                    </AlertDescription>
                  </Alert>
                  <DetailRow
                    label="Fourchette basse estimée"
                    value={formatCurrency(cfe.estimatedMin)}
                  />
                  <DetailRow
                    label="Fourchette haute estimée"
                    value={formatCurrency(cfe.estimatedMax)}
                  />
                  <DetailRow
                    label="Valeur médiane utilisée"
                    value={formatCurrency((cfe.estimatedMin + cfe.estimatedMax) / 2)}
                    highlight
                  />
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Disclaimer */}
      <p className="text-xs text-muted-foreground text-center pb-2">
        * Estimation indicative — taux URSSAF 2025. Consultez un expert-comptable pour un calcul
        personnalisé.
      </p>
    </div>
  );
}
