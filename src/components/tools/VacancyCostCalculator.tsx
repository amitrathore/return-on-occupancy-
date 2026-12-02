import { useMemo, useState } from "react";
import { vacancyCost, type RatePeriod } from "@/lib/finance";
import { formatNumber, formatPercent } from "@/lib/formatting";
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
  SelectField,
  toNumber,
  Toolbar,
  type Currency,
  type FormState,
  type Preset,
} from "./shared";

type Field = "totalCapacity" | "availableCapacity" | "occupiedUnits" | "referenceRate" | "avoidableCost" | "targetOccupancy";

const DEFAULTS: FormState<Field> & { ratePeriod: RatePeriod } = {
  totalCapacity: "200",
  availableCapacity: "200",
  occupiedUnits: "180",
  referenceRate: "1800",
  avoidableCost: "150",
  targetOccupancy: "95",
  ratePeriod: "month",
};

const PRESETS: Preset<Field>[] = [
  { label: "Multifamily", values: { ...DEFAULTS } },
  {
    label: "Hospitality",
    values: { totalCapacity: "150", availableCapacity: "150", occupiedUnits: "112", referenceRate: "189", avoidableCost: "38", targetOccupancy: "85", ratePeriod: "night" },
  },
  {
    label: "Self-storage",
    values: { totalCapacity: "640", availableCapacity: "620", occupiedUnits: "545", referenceRate: "145", avoidableCost: "4", targetOccupancy: "92", ratePeriod: "month" },
  },
  {
    label: "Office",
    values: { totalCapacity: "120000", availableCapacity: "120000", occupiedUnits: "98000", referenceRate: "42", avoidableCost: "3", targetOccupancy: "92", ratePeriod: "year" },
  },
];

const PERIODS: { value: RatePeriod; label: string }[] = [
  { value: "night", label: "Per night" },
  { value: "day", label: "Per day" },
  { value: "month", label: "Per month" },
  { value: "year", label: "Per year" },
];

export default function VacancyCostCalculator() {
  const [form, setForm] = useState(DEFAULTS);
  const [currency, setCurrency] = useState<Currency>("USD");
  const set = (k: keyof typeof DEFAULTS) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const target = form.targetOccupancy.trim() === "" ? undefined : toNumber(form.targetOccupancy) / 100;
  const result = useMemo(
    () =>
      vacancyCost({
        totalCapacity: toNumber(form.totalCapacity),
        availableCapacity: toNumber(form.availableCapacity),
        occupiedUnits: toNumber(form.occupiedUnits),
        referenceRate: toNumber(form.referenceRate),
        ratePeriod: form.ratePeriod,
        avoidableCostPerVacantUnit: form.avoidableCost.trim() === "" ? 0 : toNumber(form.avoidableCost),
        ...(target === undefined ? {} : { targetOccupancy: target }),
      }),
    [form, target],
  );

  const issues = result.status === "invalid" ? result.issues : [];
  const out = result.status === "ok" ? result.value : null;
  const periodLabel = PERIODS.find((p) => p.value === form.ratePeriod)!.label.toLowerCase();
  const m = (v: number) => money(v, currency);

  const rows = out
    ? [
        { label: "Vacant units", value: formatNumber(out.vacantUnits) },
        { label: "Physical occupancy", value: out.physicalOccupancy === null ? null : formatPercent(out.physicalOccupancy), note: "No available capacity" },
        { label: `Gross vacancy loss, ${periodLabel}`, value: m(out.grossVacancyLoss.perRatePeriod), help: "Vacant units × asking rate" },
        { label: `Lost contribution, ${periodLabel}`, value: m(out.lostContribution.perRatePeriod), help: "After costs avoided while vacant", emphasis: true },
        { label: "Lost contribution per day", value: m(out.lostContribution.perDay) },
        { label: "Lost contribution per month", value: m(out.lostContribution.perMonth) },
        { label: "Lost contribution per year", value: m(out.lostContribution.perYear) },
        ...(out.improvementAtTarget
          ? [{ label: `Recovered at ${form.targetOccupancy}% occupancy, per year`, value: m(out.improvementAtTarget.perYear), help: "Contribution regained by reaching the target" }]
          : []),
      ]
    : [];

  return (
    <Panel>
      <Presets presets={PRESETS} onApply={(p) => setForm((f) => ({ ...f, ...p.values }))} />
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField label="Rate period" value={form.ratePeriod} options={PERIODS} onChange={(v) => setForm((f) => ({ ...f, ratePeriod: v }))} />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <NumberField label="Total capacity" suffix="units" value={form.totalCapacity} onChange={set("totalCapacity")} error={issueFor(issues, "totalCapacity")} help="All controlled units, including any that are unavailable." />
          <NumberField label="Available capacity" suffix="units" value={form.availableCapacity} onChange={set("availableCapacity")} error={issueFor(issues, "availableCapacity")} help="Units that can be occupied. Include units you keep offline by choice." />
          <NumberField label="Occupied units" suffix="units" value={form.occupiedUnits} onChange={set("occupiedUnits")} error={issueFor(issues, "occupiedUnits")} />
          <NumberField label="Asking rate" prefix={currency} suffix={periodLabel} value={form.referenceRate} onChange={set("referenceRate")} error={issueFor(issues, "referenceRate")} help="Your own asking rate per unit." />
          <NumberField label="Costs avoided while a unit is vacant" prefix={currency} suffix={periodLabel} value={form.avoidableCost} onChange={set("avoidableCost")} error={issueFor(issues, "avoidableCostPerVacantUnit")} help="Variable costs you do not incur on an empty unit, e.g. utilities or housekeeping." />
          <NumberField label="Target occupancy (optional)" suffix="%" value={form.targetOccupancy} onChange={set("targetOccupancy")} error={issueFor(issues, "targetOccupancy")} slider={{ min: 50, max: 100, step: 0.5 }} />
        </div>
        <div className="space-y-6">
          <InvalidSummary issues={issues} />
          {out && <Results title="Cost of vacancy" rows={rows} />}
          {result.status === "ok" && <Notices warnings={result.warnings} assumptions={result.assumptions} />}
          <Toolbar
            tool="Cost of Vacancy Calculator"
            fileName="cost-of-vacancy"
            onReset={() => {
              setForm(DEFAULTS);
              setCurrency("USD");
            }}
            exportRows={[
              ["Total capacity", form.totalCapacity],
              ["Available capacity", form.availableCapacity],
              ["Occupied units", form.occupiedUnits],
              [`Asking rate (${currency}, ${periodLabel})`, form.referenceRate],
              [`Avoidable cost (${currency}, ${periodLabel})`, form.avoidableCost],
              ["Target occupancy (%)", form.targetOccupancy],
              ...rows.map((r) => [r.label, r.value ?? "Not defined"] as [string, string]),
            ]}
          />
        </div>
      </div>
    </Panel>
  );
}
