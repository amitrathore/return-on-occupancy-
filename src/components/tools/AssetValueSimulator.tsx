import { useMemo, useState } from "react";
import { assetValueSimulator } from "@/lib/finance";
import { formatPercent } from "@/lib/formatting";
import {
  CurrencySelect,
  InvalidSummary,
  issueFor,
  money,
  Notices,
  NumberField,
  Panel,
  Presets,
  Results,
  toNumber,
  Toolbar,
  type Currency,
  type FormState,
  type OutputRow,
  type Preset,
} from "./shared";

type Field = "units" | "monthlyNoiUpliftPerUnit" | "capRate" | "currentAnnualNoi" | "alternativeCapRate" | "implementationCost";

const DEFAULTS: FormState<Field> = {
  units: "1000",
  monthlyNoiUpliftPerUnit: "25",
  capRate: "5.5",
  currentAnnualNoi: "10800000",
  alternativeCapRate: "6.0",
  implementationCost: "250000",
};

const PRESETS: Preset<Field>[] = [
  { label: "Mid-size portfolio", values: { ...DEFAULTS } },
  { label: "Single community", values: { units: "240", monthlyNoiUpliftPerUnit: "30", capRate: "5.25", currentAnnualNoi: "2600000", alternativeCapRate: "5.75", implementationCost: "60000" } },
  { label: "Large portfolio", values: { units: "5000", monthlyNoiUpliftPerUnit: "40", capRate: "5.0", currentAnnualNoi: "54000000", alternativeCapRate: "5.5", implementationCost: "1200000" } },
];

export default function AssetValueSimulator() {
  const [form, setForm] = useState(DEFAULTS);
  const [currency, setCurrency] = useState<Currency>("USD");
  const set = (k: Field) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const optional = (v: string, scale = 1) => (v.trim() === "" ? undefined : toNumber(v) / scale);

  const result = useMemo(() => {
    const current = optional(form.currentAnnualNoi);
    const alt = optional(form.alternativeCapRate, 100);
    const impl = optional(form.implementationCost);
    return assetValueSimulator({
      units: toNumber(form.units),
      monthlyNoiUpliftPerUnit: toNumber(form.monthlyNoiUpliftPerUnit),
      capRate: toNumber(form.capRate) / 100,
      ...(current === undefined ? {} : { currentAnnualNoi: current }),
      ...(alt === undefined ? {} : { alternativeCapRate: alt }),
      ...(impl === undefined ? {} : { implementationCost: impl }),
    });
  }, [form]);

  const issues = result.status === "invalid" ? result.issues : [];
  const out = result.status === "ok" ? result.value : null;
  const m = (v: number) => money(v, currency);
  const capLabel = formatPercent(toNumber(form.capRate) / 100, { digits: 2 });

  const rows: OutputRow[] = out
    ? [
        { label: "Annual NOI improvement", value: m(out.annualNoiImprovement), help: "Units × monthly uplift × 12" },
        { label: `Implied value increase at ${capLabel}`, value: m(out.valueIncrease), emphasis: true, help: "NOI improvement ÷ cap rate" },
        ...(out.valueIncreaseNetOfImplementation !== null ? [{ label: "Value increase net of one-time implementation cost", value: m(out.valueIncreaseNetOfImplementation) }] : []),
        ...(out.currentValue !== null ? [{ label: "Current implied value", value: m(out.currentValue) }] : []),
        ...(out.projectedValue !== null ? [{ label: "Projected implied value", value: m(out.projectedValue) }] : []),
        ...(out.alternative ? [{ label: `Value increase at ${formatPercent(out.alternative.capRate, { digits: 2 })} cap rate`, value: m(out.alternative.valueIncrease), help: "Sensitivity to the cap rate" }] : []),
      ]
    : [];

  return (
    <Panel>
      <Presets presets={PRESETS} onApply={(p) => setForm((f) => ({ ...f, ...p.values }))} />
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          <CurrencySelect value={currency} onChange={setCurrency} />
          <NumberField label="Number of units" value={form.units} onChange={set("units")} error={issueFor(issues, "units")} slider={{ min: 100, max: 10000, step: 100 }} />
          <NumberField label="Sustainable NOI improvement per unit" prefix={currency} suffix="per month" value={form.monthlyNoiUpliftPerUnit} onChange={set("monthlyNoiUpliftPerUnit")} error={issueFor(issues, "monthlyNoiUpliftPerUnit")} slider={{ min: 0, max: 100, step: 5 }} help="Recurring improvement from revenue gains or cost reductions." />
          <NumberField label="Capitalization rate" suffix="%" value={form.capRate} onChange={set("capRate")} error={issueFor(issues, "capRate")} slider={{ min: 3, max: 10, step: 0.25 }} />
          <NumberField label="Alternative cap rate (optional)" suffix="%" value={form.alternativeCapRate} onChange={set("alternativeCapRate")} error={issueFor(issues, "alternativeCapRate")} help="Shows sensitivity of value to the cap rate." />
          <NumberField label="Current annual NOI (optional)" prefix={currency} value={form.currentAnnualNoi} onChange={set("currentAnnualNoi")} error={issueFor(issues, "currentAnnualNoi")} />
          <NumberField label="One-time implementation cost (optional)" prefix={currency} value={form.implementationCost} onChange={set("implementationCost")} error={issueFor(issues, "implementationCost")} help="Shown separately; it is not deducted from sustainable NOI." />
        </div>
        <div className="space-y-6">
          <InvalidSummary issues={issues} />
          {out && <Results title="Asset value impact" rows={rows} />}
          {result.status === "ok" && <Notices warnings={result.warnings} assumptions={result.assumptions} />}
          <Toolbar
            tool="Asset Value Simulator"
            fileName="asset-value"
            onReset={() => {
              setForm(DEFAULTS);
              setCurrency("USD");
            }}
            exportRows={[
              ["Units", form.units],
              [`Monthly NOI uplift per unit (${currency})`, form.monthlyNoiUpliftPerUnit],
              ["Cap rate (%)", form.capRate],
              ["Alternative cap rate (%)", form.alternativeCapRate],
              [`Current annual NOI (${currency})`, form.currentAnnualNoi],
              [`Implementation cost (${currency})`, form.implementationCost],
              ...rows.map((r) => [r.label, r.value ?? "Not defined"] as [string, string]),
            ]}
          />
        </div>
      </div>
    </Panel>
  );
}
