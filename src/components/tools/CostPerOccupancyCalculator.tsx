import { useMemo, useState } from "react";
import { costPerOccupancy, type AcquisitionBasis } from "@/lib/finance";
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
  SelectField,
  toNumber,
  Toolbar,
  type Currency,
  type FormState,
  type OutputRow,
  type Preset,
} from "./shared";

type Field = "paidMarketing" | "agencyAndTechnology" | "salesAndLeasing" | "otherAttributable" | "newAgreements" | "averageDurationMonths" | "averageMonthlyContribution";

const DEFAULTS: FormState<Field> & { basis: AcquisitionBasis } = {
  paidMarketing: "36000",
  agencyAndTechnology: "9000",
  salesAndLeasing: "27000",
  otherAttributable: "3000",
  newAgreements: "60",
  averageDurationMonths: "18",
  averageMonthlyContribution: "950",
  basis: "lease",
};

const PRESETS: Preset<Field>[] = [
  { label: "Multifamily", values: { ...DEFAULTS } },
  {
    label: "Self-storage",
    values: { paidMarketing: "8500", agencyAndTechnology: "1500", salesAndLeasing: "6000", otherAttributable: "500", newAgreements: "110", averageDurationMonths: "11", averageMonthlyContribution: "105", basis: "occupant" },
  },
  {
    label: "Hospitality",
    values: { paidMarketing: "42000", agencyAndTechnology: "61000", salesAndLeasing: "18000", otherAttributable: "4000", newAgreements: "2600", averageDurationMonths: "0.07", averageMonthlyContribution: "3900", basis: "booking" },
  },
  {
    label: "Coworking",
    values: { paidMarketing: "15000", agencyAndTechnology: "6000", salesAndLeasing: "12000", otherAttributable: "1000", newAgreements: "40", averageDurationMonths: "9", averageMonthlyContribution: "260", basis: "contract" },
  },
];

const BASES: { value: AcquisitionBasis; label: string }[] = [
  { value: "lease", label: "Leases" },
  { value: "booking", label: "Bookings" },
  { value: "occupant", label: "Occupants" },
  { value: "contract", label: "Contracts / memberships" },
];

export default function CostPerOccupancyCalculator() {
  const [form, setForm] = useState(DEFAULTS);
  const [currency, setCurrency] = useState<Currency>("USD");
  const set = (k: keyof typeof DEFAULTS) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const optional = (v: string) => (v.trim() === "" ? undefined : toNumber(v));

  const result = useMemo(() => {
    const duration = optional(form.averageDurationMonths);
    const contribution = optional(form.averageMonthlyContribution);
    return costPerOccupancy({
      basis: form.basis,
      paidMarketing: toNumber(form.paidMarketing),
      agencyAndTechnology: toNumber(form.agencyAndTechnology),
      salesAndLeasing: toNumber(form.salesAndLeasing),
      otherAttributable: toNumber(form.otherAttributable),
      newAgreements: toNumber(form.newAgreements),
      ...(duration === undefined ? {} : { averageDurationMonths: duration }),
      ...(contribution === undefined ? {} : { averageMonthlyContribution: contribution }),
    });
  }, [form]);

  const issues = result.status === "invalid" ? result.issues : [];
  const out = result.status === "ok" ? result.value : null;
  const noun = BASES.find((b) => b.value === form.basis)!.label.toLowerCase();
  const m = (v: number) => money(v, currency);

  const rows: OutputRow[] = out
    ? [
        { label: "Direct acquisition cost", value: m(out.directCost) },
        { label: "Fully loaded acquisition cost", value: m(out.fullyLoadedCost) },
        { label: "Direct cost per occupancy", value: out.directCpo.status === "ok" ? m(out.directCpo.value) : null, note: out.directCpo.status === "undefined" ? out.directCpo.reason.message : undefined },
        { label: "Fully loaded cost per occupancy", value: out.fullyLoadedCpo.status === "ok" ? m(out.fullyLoadedCpo.value) : null, emphasis: true, note: out.fullyLoadedCpo.status === "undefined" ? "Undefined: no new agreements" : undefined },
        ...(out.paybackMonths
          ? [{ label: "Payback period", value: out.paybackMonths.status === "ok" ? `${formatNumber(out.paybackMonths.value, 1)} months` : null, note: "Never paid back", help: "Fully loaded CPO ÷ monthly contribution" }]
          : []),
        ...(out.lifetimeContribution !== null ? [{ label: "Lifetime contribution per occupant", value: m(out.lifetimeContribution) }] : []),
        ...(out.lifetimeToAcquisitionRatio
          ? [{ label: "Lifetime contribution ÷ acquisition cost", value: out.lifetimeToAcquisitionRatio.status === "ok" ? `${formatNumber(out.lifetimeToAcquisitionRatio.value, 1)}×` : null }]
          : []),
      ]
    : [];

  return (
    <Panel>
      <Presets presets={PRESETS} onApply={(p) => setForm((f) => ({ ...f, ...p.values }))} />
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField label="What counts as a new occupancy" value={form.basis} options={BASES} onChange={(v) => setForm((f) => ({ ...f, basis: v }))} />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <fieldset className="space-y-5">
            <legend className="eyebrow">Acquisition costs for the period</legend>
            <NumberField label="Paid marketing" prefix={currency} value={form.paidMarketing} onChange={set("paidMarketing")} error={issueFor(issues, "paidMarketing")} help="Advertising, listings and paid media." />
            <NumberField label="Agency and technology fees" prefix={currency} value={form.agencyAndTechnology} onChange={set("agencyAndTechnology")} error={issueFor(issues, "agencyAndTechnology")} help="Commissions, booking channels, lead-management software." />
            <NumberField label="Sales and leasing costs" prefix={currency} value={form.salesAndLeasing} onChange={set("salesAndLeasing")} error={issueFor(issues, "salesAndLeasing")} help="Leasing staff time and incentives attributable to acquisition." />
            <NumberField label="Other attributable costs" prefix={currency} value={form.otherAttributable} onChange={set("otherAttributable")} error={issueFor(issues, "otherAttributable")} />
          </fieldset>
          <NumberField label={`New ${noun} in the period`} value={form.newAgreements} onChange={set("newAgreements")} error={issueFor(issues, "newAgreements")} />
          <fieldset className="space-y-5">
            <legend className="eyebrow">Optional: payback and lifetime value</legend>
            <NumberField label="Average duration" suffix="months" value={form.averageDurationMonths} onChange={set("averageDurationMonths")} error={issueFor(issues, "averageDurationMonths")} />
            <NumberField label="Average monthly contribution per occupant" prefix={currency} value={form.averageMonthlyContribution} onChange={set("averageMonthlyContribution")} error={issueFor(issues, "averageMonthlyContribution")} help="Revenue minus variable costs, excluding acquisition cost so it is not counted twice." />
          </fieldset>
        </div>
        <div className="space-y-6">
          <InvalidSummary issues={issues} />
          {out && <Results title="Acquisition efficiency" rows={rows} />}
          {result.status === "ok" && <Notices warnings={result.warnings} assumptions={result.assumptions} />}
          <Toolbar
            tool="Cost Per Occupancy Calculator"
            fileName="cost-per-occupancy"
            onReset={() => {
              setForm(DEFAULTS);
              setCurrency("USD");
            }}
            exportRows={[
              [`Paid marketing (${currency})`, form.paidMarketing],
              [`Agency and technology (${currency})`, form.agencyAndTechnology],
              [`Sales and leasing (${currency})`, form.salesAndLeasing],
              [`Other attributable (${currency})`, form.otherAttributable],
              [`New ${noun}`, form.newAgreements],
              ["Average duration (months)", form.averageDurationMonths],
              [`Monthly contribution (${currency})`, form.averageMonthlyContribution],
              ...rows.map((r) => [r.label, r.value ?? r.note ?? "Not defined"] as [string, string]),
            ]}
          />
        </div>
      </div>
    </Panel>
  );
}
