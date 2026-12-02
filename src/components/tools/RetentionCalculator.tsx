import { useMemo, useState } from "react";
import { retentionLifetimeValue } from "@/lib/finance";
import { formatNumber } from "@/lib/formatting";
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

type Field = "monthlyRevenue" | "margin" | "duration" | "acquisitionCost" | "turnoverCost" | "vacancy" | "improvedDuration" | "units";

const DEFAULTS: FormState<Field> = {
  monthlyRevenue: "1800",
  margin: "60",
  duration: "18",
  acquisitionCost: "1250",
  turnoverCost: "1500",
  vacancy: "1",
  improvedDuration: "24",
  units: "200",
};

const PRESETS: Preset<Field>[] = [
  { label: "Multifamily", values: { ...DEFAULTS } },
  { label: "Self-storage", values: { monthlyRevenue: "150", margin: "70", duration: "12", acquisitionCost: "120", turnoverCost: "40", vacancy: "1.5", improvedDuration: "15", units: "620" } },
  { label: "Senior living", values: { monthlyRevenue: "6200", margin: "30", duration: "26", acquisitionCost: "6500", turnoverCost: "3000", vacancy: "2", improvedDuration: "30", units: "120" } },
  { label: "Coworking", values: { monthlyRevenue: "450", margin: "55", duration: "10", acquisitionCost: "600", turnoverCost: "100", vacancy: "1", improvedDuration: "14", units: "300" } },
];

export default function RetentionCalculator() {
  const [form, setForm] = useState(DEFAULTS);
  const [currency, setCurrency] = useState<Currency>("USD");
  const set = (k: Field) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const opt = (v: string) => (v.trim() === "" ? undefined : toNumber(v));

  const result = useMemo(() => {
    const improved = opt(form.improvedDuration);
    const units = opt(form.units);
    return retentionLifetimeValue({
      monthlyRevenue: toNumber(form.monthlyRevenue),
      contributionMargin: toNumber(form.margin) / 100,
      expectedDurationMonths: toNumber(form.duration),
      acquisitionCost: toNumber(form.acquisitionCost),
      turnoverCost: toNumber(form.turnoverCost),
      vacancyBetweenOccupantsMonths: toNumber(form.vacancy),
      ...(improved === undefined ? {} : { improvedDurationMonths: improved }),
      ...(units === undefined ? {} : { units }),
    });
  }, [form]);

  const issues = result.status === "invalid" ? result.issues : [];
  const out = result.status === "ok" ? result.value : null;
  const m = (v: number) => money(v, currency);

  const rows: OutputRow[] = out
    ? [
        { label: "Monthly contribution per occupant", value: m(out.monthlyContribution) },
        { label: "Lifetime contribution", value: m(out.lifetimeContribution), help: "Monthly contribution × duration" },
        { label: "Net lifetime value after acquisition", value: m(out.netLifetimeValue), emphasis: true },
        {
          label: "Lifetime contribution ÷ acquisition cost",
          value: out.lifetimeToAcquisition.status === "ok" ? `${formatNumber(out.lifetimeToAcquisition.value, 1)}×` : null,
          note: "No acquisition cost",
        },
        { label: "Cost to replace an occupant", value: m(out.replacementCost), help: "Acquisition + turnover + contribution lost while vacant" },
        { label: "Turnovers per unit per year", value: formatNumber(out.turnoversPerUnitPerYear, 2) },
        { label: "Annual replacement cost per unit", value: m(out.annualReplacementCostPerUnit) },
        ...(out.improvement
          ? [
              { label: `Annual saving per unit at ${formatNumber(out.improvement.durationMonths, 1)} months`, value: m(out.improvement.annualSavingPerUnit) },
              ...(out.improvement.annualSavingPortfolio !== null
                ? [{ label: `Annual saving across ${form.units} units`, value: m(out.improvement.annualSavingPortfolio), emphasis: true }]
                : []),
            ]
          : []),
      ]
    : [];

  return (
    <Panel>
      <Presets presets={PRESETS} onApply={(p) => setForm((f) => ({ ...f, ...p.values }))} />
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          <CurrencySelect value={currency} onChange={setCurrency} />
          <NumberField label="Average revenue per occupant" prefix={currency} suffix="/ month" value={form.monthlyRevenue} onChange={set("monthlyRevenue")} error={issueFor(issues, "monthlyRevenue")} />
          <NumberField label="Contribution margin" suffix="%" value={form.margin} onChange={set("margin")} error={issueFor(issues, "contributionMargin")} help="Share of revenue left after variable costs of serving the occupant." slider={{ min: 0, max: 100, step: 1 }} />
          <NumberField label="Expected duration of occupancy" suffix="months" value={form.duration} onChange={set("duration")} error={issueFor(issues, "expectedDurationMonths")} slider={{ min: 1, max: 60, step: 1 }} />
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField label="Acquisition cost per occupant" prefix={currency} value={form.acquisitionCost} onChange={set("acquisitionCost")} error={issueFor(issues, "acquisitionCost")} />
            <NumberField label="Turnover cost per move-out" prefix={currency} value={form.turnoverCost} onChange={set("turnoverCost")} error={issueFor(issues, "turnoverCost")} />
          </div>
          <NumberField label="Vacancy between occupants" suffix="months" value={form.vacancy} onChange={set("vacancy")} error={issueFor(issues, "vacancyBetweenOccupantsMonths")} />
          <fieldset className="space-y-5">
            <legend className="eyebrow">Optional: value of better retention</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <NumberField label="Improved duration" suffix="months" value={form.improvedDuration} onChange={set("improvedDuration")} error={issueFor(issues, "improvedDurationMonths")} />
              <NumberField label="Units" value={form.units} onChange={set("units")} error={issueFor(issues, "units")} />
            </div>
          </fieldset>
        </div>
        <div className="space-y-6">
          <InvalidSummary issues={issues} />
          {out && <Results title="Occupant economics" rows={rows} />}
          {out && (
            <div className="overflow-x-auto">
              <table className="num w-full text-sm">
                <caption className="mb-2 text-left text-sm font-semibold text-heading">Sensitivity to duration</caption>
                <thead className="text-left text-muted">
                  <tr>
                    <th className="py-1 pr-3">Duration</th>
                    <th className="py-1 pr-3 text-right">Net lifetime value</th>
                    <th className="py-1 text-right">Replacement cost per unit-year</th>
                  </tr>
                </thead>
                <tbody>
                  {out.sensitivity.map((s) => (
                    <tr key={s.durationMonths} className="border-t border-rule">
                      <td className="py-1 pr-3">{formatNumber(s.durationMonths, 1)} months</td>
                      <td className="py-1 pr-3 text-right">{m(s.netLifetimeValue)}</td>
                      <td className="py-1 text-right">{m(s.annualTurnoverCostPerUnit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {result.status === "ok" && <Notices warnings={result.warnings} assumptions={result.assumptions} />}
          <Toolbar
            tool="Retention and Lifetime Value Calculator"
            fileName="retention-lifetime-value"
            onReset={() => {
              setForm(DEFAULTS);
              setCurrency("USD");
            }}
            exportRows={[
              [`Monthly revenue (${currency})`, form.monthlyRevenue],
              ["Contribution margin (%)", form.margin],
              ["Duration (months)", form.duration],
              [`Acquisition cost (${currency})`, form.acquisitionCost],
              [`Turnover cost (${currency})`, form.turnoverCost],
              ["Vacancy between occupants (months)", form.vacancy],
              ["Improved duration (months)", form.improvedDuration],
              ["Units", form.units],
              ...rows.map((r) => [r.label, r.value ?? r.note ?? "Not defined"] as [string, string]),
            ]}
          />
        </div>
      </div>
    </Panel>
  );
}
