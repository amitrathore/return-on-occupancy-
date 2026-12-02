import { useMemo, useState } from "react";
import { capitalProductivity, type ValidResult } from "@/lib/finance";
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

type Field = "investedCapital" | "units" | "utilization" | "revenuePerUnit" | "operatingExpenses" | "maintenanceCapital" | "taxRate";

const DEFAULTS: FormState<Field> = {
  investedCapital: "60000000",
  units: "240",
  utilization: "95",
  revenuePerUnit: "24000",
  operatingExpenses: "2400000",
  maintenanceCapital: "120000",
  taxRate: "",
};

const PRESETS: Preset<Field>[] = [
  { label: "Apartment community", values: { ...DEFAULTS } },
  { label: "Self-storage facility", values: { investedCapital: "11500000", units: "620", utilization: "90", revenuePerUnit: "1700", operatingExpenses: "340000", maintenanceCapital: "25000", taxRate: "" } },
  { label: "Select-service hotel", values: { investedCapital: "32000000", units: "150", utilization: "74", revenuePerUnit: "64000", operatingExpenses: "4900000", maintenanceCapital: "310000", taxRate: "" } },
  { label: "Data hall", values: { investedCapital: "90000000", units: "800", utilization: "82", revenuePerUnit: "30000", operatingExpenses: "9500000", maintenanceCapital: "900000", taxRate: "21" } },
];

export default function CapitalProductivityCalculator() {
  const [form, setForm] = useState(DEFAULTS);
  const [currency, setCurrency] = useState<Currency>("USD");
  const set = (k: Field) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const result = useMemo(() => {
    const tax = form.taxRate.trim() === "" ? undefined : toNumber(form.taxRate) / 100;
    return capitalProductivity({
      investedCapital: toNumber(form.investedCapital),
      units: toNumber(form.units),
      utilization: toNumber(form.utilization) / 100,
      annualRevenuePerOccupiedUnit: toNumber(form.revenuePerUnit),
      operatingExpenses: toNumber(form.operatingExpenses),
      maintenanceCapital: toNumber(form.maintenanceCapital),
      ...(tax === undefined ? {} : { operatingTaxRate: tax }),
    });
  }, [form]);

  const issues = result.status === "invalid" ? result.issues : [];
  const out = result.status === "ok" ? result.value : null;
  const m = (v: number) => money(v, currency);
  const cents = (r: ValidResult) => (r.status === "ok" ? money(r.value, currency) : null);
  const note = (r: ValidResult) => (r.status === "undefined" ? r.reason.message : undefined);

  const rows: OutputRow[] = out
    ? [
        { label: "Annual revenue", value: m(out.annualRevenue) },
        { label: "Operating profit", value: m(out.operatingProfit) },
        { label: "Profit after maintenance capital", value: m(out.profitAfterReserves) },
        { label: "Revenue per dollar of capital", value: cents(out.revenuePerDollar), note: note(out.revenuePerDollar) },
        { label: "Profit per dollar of capital", value: cents(out.profitPerDollar), note: note(out.profitPerDollar), emphasis: true },
        { label: "Capital per available unit", value: out.capitalPerAvailableUnit.status === "ok" ? m(out.capitalPerAvailableUnit.value) : null, note: note(out.capitalPerAvailableUnit) },
        { label: "Capital per occupied unit", value: out.capitalPerOccupiedUnit.status === "ok" ? m(out.capitalPerOccupiedUnit.value) : null, note: note(out.capitalPerOccupiedUnit) },
        {
          label: "Illustrative return on capital",
          value: out.illustrativeRoic.status === "ok" ? formatPercent(out.illustrativeRoic.value, { digits: 2 }) : null,
          note: note(out.illustrativeRoic),
          help: form.taxRate.trim() === "" ? "Pre-tax, after maintenance capital" : "After tax and maintenance capital",
        },
      ]
    : [];

  return (
    <Panel>
      <Presets presets={PRESETS} onApply={(p) => setForm((f) => ({ ...f, ...p.values }))} />
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          <CurrencySelect value={currency} onChange={setCurrency} />
          <NumberField label="Capital invested" prefix={currency} value={form.investedCapital} onChange={set("investedCapital")} error={issueFor(issues, "investedCapital")} help="Cost to create or acquire the capacity." />
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField label="Units of capacity" value={form.units} onChange={set("units")} error={issueFor(issues, "units")} />
            <NumberField label="Utilization" suffix="%" value={form.utilization} onChange={set("utilization")} error={issueFor(issues, "utilization")} />
          </div>
          <NumberField label="Effective annual revenue per occupied unit" prefix={currency} value={form.revenuePerUnit} onChange={set("revenuePerUnit")} error={issueFor(issues, "annualRevenuePerOccupiedUnit")} />
          <NumberField label="Annual operating expenses" prefix={currency} value={form.operatingExpenses} onChange={set("operatingExpenses")} error={issueFor(issues, "operatingExpenses")} />
          <NumberField label="Annual maintenance capital" prefix={currency} value={form.maintenanceCapital} onChange={set("maintenanceCapital")} error={issueFor(issues, "maintenanceCapital")} help="Recurring capital needed to keep the capacity competitive." />
          <NumberField label="Operating tax rate (optional)" suffix="%" value={form.taxRate} onChange={set("taxRate")} error={issueFor(issues, "operatingTaxRate")} />
        </div>
        <div className="space-y-6">
          <InvalidSummary issues={issues} />
          {out && <Results title="Capital productivity" rows={rows} />}
          {result.status === "ok" && <Notices warnings={result.warnings} assumptions={result.assumptions} />}
          <Toolbar
            tool="Capital Productivity Calculator"
            fileName="capital-productivity"
            onReset={() => {
              setForm(DEFAULTS);
              setCurrency("USD");
            }}
            exportRows={[
              [`Capital invested (${currency})`, form.investedCapital],
              ["Units", form.units],
              ["Utilization (%)", form.utilization],
              [`Revenue per occupied unit (${currency})`, form.revenuePerUnit],
              [`Operating expenses (${currency})`, form.operatingExpenses],
              [`Maintenance capital (${currency})`, form.maintenanceCapital],
              ["Tax rate (%)", form.taxRate],
              ...rows.map((r) => [r.label, r.value ?? r.note ?? "Not defined"] as [string, string]),
            ]}
          />
        </div>
      </div>
    </Panel>
  );
}
