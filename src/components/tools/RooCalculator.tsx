/**
 * Return on Occupancy calculator (brief §13.6; methodology §4–§7).
 * Asset lens (NOI over cost basis) by default; Enterprise lens (NOPAT) optional.
 */
import { useMemo, useState } from "react";
import {
  averageInvestedCapital,
  netOperatingIncome,
  nopat,
  returnOnOccupancy,
  type RooLens,
  type ValidResult,
} from "@/lib/finance";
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
  SelectField,
  toNumber,
  Toolbar,
  type Currency,
  type FormState,
  type OutputRow,
  type Preset,
} from "./shared";

type Field =
  | "units"
  | "askingRate"
  | "occupancyRevenue"
  | "ancillaryRevenue"
  | "operatingExpenses"
  | "managementFeeRate"
  | "depreciation"
  | "corporateOverhead"
  | "taxRate"
  | "capitalBegin"
  | "capitalEnd";

const DEFAULTS: FormState<Field> & { lens: RooLens; management: "third-party" | "self-managed" } = {
  units: "1000",
  askingRate: "1800",
  occupancyRevenue: "20300000",
  ancillaryRevenue: "0",
  operatingExpenses: "9500000",
  managementFeeRate: "3",
  depreciation: "4000000",
  corporateOverhead: "800000",
  taxRate: "21",
  capitalBegin: "180000000",
  capitalEnd: "180000000",
  lens: "asset",
  management: "third-party",
};

const PRESETS: Preset<Field>[] = [
  { label: "Apartment portfolio", values: { ...DEFAULTS } },
  {
    label: "Select-service hotel",
    values: { units: "150", askingRate: "5400", occupancyRevenue: "7100000", ancillaryRevenue: "650000", operatingExpenses: "4900000", capitalBegin: "32000000", capitalEnd: "33000000", management: "third-party" },
  },
  {
    label: "Self-storage facility",
    values: { units: "620", askingRate: "145", occupancyRevenue: "925000", ancillaryRevenue: "70000", operatingExpenses: "340000", capitalBegin: "11500000", capitalEnd: "11500000", management: "self-managed", managementFeeRate: "6" },
  },
];

const pct = (r: ValidResult, digits = 1) => (r.status === "ok" ? formatPercent(r.value, { digits }) : null);
const reasonOf = (r: ValidResult) => (r.status === "undefined" ? r.reason.message : undefined);

export default function RooCalculator() {
  const [form, setForm] = useState(DEFAULTS);
  const [currency, setCurrency] = useState<Currency>("USD");
  const set = (k: Field) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const enterprise = form.lens === "enterprise";

  const calc = useMemo(() => {
    const potentialRevenue = toNumber(form.units) * toNumber(form.askingRate) * 12;
    const ancillary = form.ancillaryRevenue.trim() === "" ? 0 : toNumber(form.ancillaryRevenue);
    const noiResult = netOperatingIncome({
      occupancyRevenue: toNumber(form.occupancyRevenue),
      ancillaryRevenue: ancillary,
      operatingExpenses: toNumber(form.operatingExpenses),
      management:
        form.management === "self-managed"
          ? { type: "self-managed", marketFeeRate: toNumber(form.managementFeeRate) / 100 }
          : { type: "third-party" },
    });
    const capital = averageInvestedCapital({ begin: toNumber(form.capitalBegin), end: toNumber(form.capitalEnd) });
    if (noiResult.status !== "ok") return { issues: noiResult.status === "invalid" ? noiResult.issues : [], noi: null };
    if (capital.status !== "ok") return { issues: capital.status === "invalid" ? capital.issues : [], noi: noiResult.value };
    const noi = noiResult.value;

    let returnValue = noi.noi;
    let nopatAssumptions: string[] = [];
    if (enterprise) {
      const n = nopat({
        ebit: noi.noi - toNumber(form.depreciation) - toNumber(form.corporateOverhead),
        operatingTaxRate: toNumber(form.taxRate) / 100,
      });
      if (n.status !== "ok") return { issues: n.status === "invalid" ? n.issues : [], noi };
      returnValue = n.value;
      nopatAssumptions = n.assumptions;
    }
    const roo = returnOnOccupancy({
      ...(enterprise ? { lens: "enterprise" as const, nopat: returnValue } : { lens: "asset" as const, noi: returnValue }),
      potentialRevenue,
      occupancyRevenue: toNumber(form.occupancyRevenue),
      ancillaryRevenue: ancillary,
      averageInvestedCapital: capital.value,
    });
    return { issues: roo.status === "invalid" ? roo.issues : [], noi, roo, capital, returnValue, nopatAssumptions, potentialRevenue };
  }, [form, enterprise]);

  const out = calc.roo?.status === "ok" ? calc.roo.value : null;
  const m = (v: number) => money(v, currency);
  const rows: OutputRow[] = out
    ? [
        { label: "Potential revenue", value: m(out.annual.potentialRevenue), help: "Units × asking rate × 12" },
        { label: enterprise ? "NOPAT" : "Net operating income", value: m(out.annual.return) },
        { label: "Average invested capital", value: m(out.annual.averageInvestedCapital) },
        { label: "Margin", value: pct(out.factors.margin), note: reasonOf(out.factors.margin), help: `${enterprise ? "NOPAT" : "NOI"} ÷ realized revenue` },
        { label: "Economic Occupancy", value: pct(out.factors.economicOccupancy), note: reasonOf(out.factors.economicOccupancy), help: "Occupancy revenue ÷ potential revenue" },
        ...(out.annual.ancillaryRevenue > 0
          ? [{ label: "Ancillary factor (1 + a)", value: out.factors.ancillaryFactor.status === "ok" ? `${out.factors.ancillaryFactor.value.toFixed(3)}×` : null, note: reasonOf(out.factors.ancillaryFactor) }]
          : []),
        { label: "Capacity Yield", value: pct(out.factors.capacityYield), note: reasonOf(out.factors.capacityYield), help: "Potential revenue ÷ invested capital" },
        { label: `${enterprise ? "Enterprise" : "Asset"} Return on Occupancy`, value: pct(out.roo, 2), note: "Not meaningful", emphasis: true },
        ...(out.roo.status === "undefined"
          ? [{ label: "Return on revenue potential", value: pct(out.returnOnRevenuePotential, 2), help: "Shown when invested capital is zero or negative" }]
          : []),
      ]
    : [];

  const hasAncillary = (out?.annual.ancillaryRevenue ?? 0) > 0;
  const equation =
    out && out.decomposition.available
      ? [
          pct(out.factors.margin),
          pct(out.factors.economicOccupancy),
          ...(hasAncillary ? [`${out.factors.ancillaryFactor.value!.toFixed(3)}`] : []),
          pct(out.factors.capacityYield),
        ].join(" × ")
      : null;

  const warnings = [
    ...(calc.capital?.status === "ok" ? calc.capital.warnings : []),
    ...(calc.roo?.status === "ok" ? calc.roo.warnings : []),
    ...(out?.factors.economicOccupancy.warnings ?? []),
  ];
  const assumptions = [
    ...(calc.roo?.status === "ok" ? calc.roo.assumptions : []),
    ...(calc.capital?.status === "ok" ? calc.capital.assumptions : []),
    ...(calc.nopatAssumptions ?? []),
    "Potential revenue assumes all units are available for the full year at the asking rate entered.",
  ];

  return (
    <Panel>
      <Presets presets={PRESETS} onApply={(p) => setForm((f) => ({ ...f, ...p.values }))} />
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              label="Lens"
              value={form.lens}
              options={[
                { value: "asset", label: "Asset ROO (NOI)" },
                { value: "enterprise", label: "Enterprise ROO (NOPAT)" },
              ]}
              onChange={(v) => setForm((f) => ({ ...f, lens: v }))}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <fieldset className="space-y-5">
            <legend className="eyebrow">Capacity</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <NumberField label="Available units" value={form.units} onChange={set("units")} error={issueFor(calc.issues, "potentialRevenue")} />
              <NumberField label="Asking rate per unit" prefix={currency} suffix="/ month" value={form.askingRate} onChange={set("askingRate")} />
            </div>
          </fieldset>
          <fieldset className="space-y-5">
            <legend className="eyebrow">Annual revenue and costs</legend>
            <NumberField label="Realized occupancy revenue" prefix={currency} value={form.occupancyRevenue} onChange={set("occupancyRevenue")} error={issueFor(calc.issues, "occupancyRevenue")} help="After vacancy, concessions and credit loss." />
            <NumberField label="Ancillary revenue" prefix={currency} value={form.ancillaryRevenue} onChange={set("ancillaryRevenue")} error={issueFor(calc.issues, "ancillaryRevenue")} help="Optional revenue that is not the sale of capacity time." />
            <NumberField label="Property operating expenses" prefix={currency} value={form.operatingExpenses} onChange={set("operatingExpenses")} error={issueFor(calc.issues, "operatingExpenses")} help="Excludes debt service, depreciation, capex and income tax." />
            <SelectField
              label="Management"
              value={form.management}
              options={[
                { value: "third-party", label: "Fee included in expenses" },
                { value: "self-managed", label: "Self-managed: impute market fee" },
              ]}
              onChange={(v) => setForm((f) => ({ ...f, management: v }))}
            />
            {form.management === "self-managed" && (
              <NumberField label="Market management fee" suffix="% of revenue" value={form.managementFeeRate} onChange={set("managementFeeRate")} error={issueFor(calc.issues, "management")} />
            )}
            {enterprise && (
              <div className="grid gap-5 sm:grid-cols-3">
                <NumberField label="Depreciation" prefix={currency} value={form.depreciation} onChange={set("depreciation")} />
                <NumberField label="Corporate overhead" prefix={currency} value={form.corporateOverhead} onChange={set("corporateOverhead")} />
                <NumberField label="Operating tax rate" suffix="%" value={form.taxRate} onChange={set("taxRate")} error={issueFor(calc.issues, "operatingTaxRate")} />
              </div>
            )}
          </fieldset>
          <fieldset className="space-y-5">
            <legend className="eyebrow">Invested capital</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <NumberField label="Beginning of year" prefix={currency} value={form.capitalBegin} onChange={set("capitalBegin")} error={issueFor(calc.issues, "begin")} help={enterprise ? "Net operating invested capital." : "Gross undepreciated cost basis."} />
              <NumberField label="End of year" prefix={currency} value={form.capitalEnd} onChange={set("capitalEnd")} error={issueFor(calc.issues, "end")} />
            </div>
          </fieldset>
        </div>
        <div className="space-y-6">
          <InvalidSummary issues={calc.issues} />
          {out && (
            <>
              <div className="rounded-lg bg-inverse p-6 text-on-inverse" aria-live="polite">
                <p className="text-sm opacity-80">{enterprise ? "Enterprise" : "Asset"} Return on Occupancy</p>
                <p className="num mt-1 text-5xl font-semibold">{pct(out.roo, 2) ?? "n/m"}</p>
                {equation && <p className="num mt-3 text-sm opacity-80">= {equation}</p>}
              </div>
              <Results title="Breakdown" rows={rows} live={false} />
            </>
          )}
          {(out || calc.issues.length > 0) && <Notices warnings={warnings} assumptions={assumptions} />}
          <Toolbar
            tool="Return on Occupancy Calculator"
            fileName="return-on-occupancy"
            onReset={() => {
              setForm(DEFAULTS);
              setCurrency("USD");
            }}
            exportRows={[
              ["Lens", enterprise ? "Enterprise" : "Asset"],
              ["Available units", form.units],
              [`Asking rate per month (${currency})`, form.askingRate],
              [`Occupancy revenue (${currency})`, form.occupancyRevenue],
              [`Ancillary revenue (${currency})`, form.ancillaryRevenue],
              [`Operating expenses (${currency})`, form.operatingExpenses],
              [`Capital, beginning (${currency})`, form.capitalBegin],
              [`Capital, end (${currency})`, form.capitalEnd],
              ...rows.map((r) => [r.label, r.value ?? r.note ?? "Not defined"] as [string, string]),
            ]}
          />
        </div>
      </div>
    </Panel>
  );
}
