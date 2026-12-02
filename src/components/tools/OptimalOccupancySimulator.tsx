/**
 * Optimal Occupancy Simulator (brief §13.4). Educational model with a
 * hypothetical linear price-demand curve. Profit and occupancy are shown as two
 * charts sharing the price axis (never a dual axis).
 */
import { useMemo, useState } from "react";
import { demandOccupancy, optimalOccupancy } from "@/lib/finance";
import { formatCurrency, formatPercent } from "@/lib/formatting";
import LineChart from "./LineChart";
import {
  CurrencySelect,
  InvalidSummary,
  issueFor,
  money,
  Notices,
  NumberField,
  Panel,
  Presets,
  toNumber,
  Toolbar,
  type Currency,
  type FormState,
  type Preset,
} from "./shared";

type Field = "unitsPerDay" | "variableCost" | "fixedCost" | "anchorPrice" | "occupancyAtAnchor" | "slope" | "minPrice" | "maxPrice" | "step" | "currentPrice";

const DEFAULTS: FormState<Field> = {
  unitsPerDay: "100",
  variableCost: "20",
  fixedCost: "180000",
  anchorPrice: "100",
  occupancyAtAnchor: "95",
  slope: "0.65",
  minPrice: "60",
  maxPrice: "160",
  step: "5",
  currentPrice: "100",
};

const PRESETS: Preset<Field>[] = [
  { label: "Hotel (brief example)", values: { ...DEFAULTS } },
  { label: "Price-sensitive demand", values: { ...DEFAULTS, slope: "1.1" } },
  { label: "Price-insensitive demand", values: { ...DEFAULTS, slope: "0.35", maxPrice: "220" } },
  { label: "High variable cost", values: { ...DEFAULTS, variableCost: "55" } },
];

export default function OptimalOccupancySimulator() {
  const [form, setForm] = useState(DEFAULTS);
  const [currency, setCurrency] = useState<Currency>("USD");
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  const set = (k: Field) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const demand = {
    anchorPrice: toNumber(form.anchorPrice),
    occupancyAtAnchor: toNumber(form.occupancyAtAnchor) / 100,
    // Entered as percentage points of occupancy lost per currency unit.
    slope: toNumber(form.slope) / 100,
  };
  const result = useMemo(
    () =>
      optimalOccupancy({
        unitsPerDay: toNumber(form.unitsPerDay),
        variableCostPerOccupiedUnit: toNumber(form.variableCost),
        fixedAnnualCost: toNumber(form.fixedCost),
        demand,
        prices: { min: toNumber(form.minPrice), max: toNumber(form.maxPrice), step: toNumber(form.step) },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [form],
  );
  const issues = result.status === "invalid" ? result.issues : [];
  const out = result.status === "ok" ? result.value : null;
  const current = toNumber(form.currentPrice);
  const currentPoint = out?.points.find((p) => p.price === current);
  const excess = out?.points.filter((p) => p.demandExceedsCapacity) ?? [];
  const shade = excess.length > 0 ? { from: excess[0]!.price, to: excess[excess.length - 1]!.price, label: "Demand exceeds capacity" } : null;
  const m = (v: number) => money(v, currency);
  const mc = (v: number) => money(v, currency, true);
  const whole = (v: number) => formatCurrency(v, { currency, digits: 0 });

  return (
    <Panel>
      <Presets presets={PRESETS} onApply={(p) => setForm((f) => ({ ...f, ...p.values }))} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="space-y-5">
          <CurrencySelect value={currency} onChange={setCurrency} />
          <fieldset className="space-y-4">
            <legend className="eyebrow">Capacity and costs</legend>
            <NumberField label="Units available per day" value={form.unitsPerDay} onChange={set("unitsPerDay")} error={issueFor(issues, "unitsPerDay")} />
            <NumberField label="Variable cost per occupied unit" prefix={currency} value={form.variableCost} onChange={set("variableCost")} error={issueFor(issues, "variableCostPerOccupiedUnit")} />
            <NumberField label="Fixed annual operating cost" prefix={currency} value={form.fixedCost} onChange={set("fixedCost")} error={issueFor(issues, "fixedAnnualCost")} slider={{ min: 100000, max: 500000, step: 10000 }} />
          </fieldset>
          <fieldset className="space-y-4">
            <legend className="eyebrow">Hypothetical demand</legend>
            <div className="grid grid-cols-2 gap-4">
              <NumberField label="At price" prefix={currency} value={form.anchorPrice} onChange={set("anchorPrice")} error={issueFor(issues, "demand.anchorPrice")} />
              <NumberField label="Occupancy is" suffix="%" value={form.occupancyAtAnchor} onChange={set("occupancyAtAnchor")} error={issueFor(issues, "demand.occupancyAtAnchor")} />
            </div>
            <NumberField label="Occupancy lost per $1 increase" suffix="pts" value={form.slope} onChange={set("slope")} error={issueFor(issues, "demand.slope")} slider={{ min: 0.1, max: 2, step: 0.05 }} help="Price sensitivity of demand." />
          </fieldset>
          <fieldset className="space-y-4">
            <legend className="eyebrow">Prices to test</legend>
            <div className="grid grid-cols-3 gap-3">
              <NumberField label="From" value={form.minPrice} onChange={set("minPrice")} error={issueFor(issues, "prices.min")} />
              <NumberField label="To" value={form.maxPrice} onChange={set("maxPrice")} error={issueFor(issues, "prices.max")} />
              <NumberField label="Step" value={form.step} onChange={set("step")} error={issueFor(issues, "prices.step")} />
            </div>
            <NumberField label="Your current price (optional)" prefix={currency} value={form.currentPrice} onChange={set("currentPrice")} help="Must be one of the tested prices to be compared." />
          </fieldset>
        </div>

        <div className="min-w-0 space-y-6">
          <InvalidSummary issues={issues} />
          {out && (
            <>
              <div className="grid gap-4 sm:grid-cols-3" aria-live="polite">
                <div className="rounded-lg bg-inverse p-4 text-on-inverse">
                  <p className="text-xs opacity-80">Best tested price</p>
                  <p className="num mt-1 text-3xl font-semibold">{m(out.best.price)}</p>
                </div>
                <div className="rounded-lg border border-rule p-4">
                  <p className="text-xs text-muted">Occupancy at that price</p>
                  <p className="num mt-1 text-3xl font-semibold text-heading">{formatPercent(out.best.occupancy)}</p>
                </div>
                <div className="rounded-lg border border-rule p-4">
                  <p className="text-xs text-muted">Annual profit</p>
                  <p className="num mt-1 text-3xl font-semibold text-heading">{mc(out.best.profit)}</p>
                </div>
              </div>
              {currentPoint && currentPoint.price !== out.best.price && (
                <p className="text-sm">
                  At your current price of {m(currentPoint.price)}, occupancy is {formatPercent(currentPoint.occupancy)} and
                  annual profit is {m(currentPoint.profit)}. The best tested price earns{" "}
                  <strong className="text-heading">{m(out.best.profit - currentPoint.profit)} more</strong>
                  {out.best.occupancy < currentPoint.occupancy ? " at lower occupancy." : "."}
                </p>
              )}
              <LineChart
                title="Annual profit by price"
                points={out.points.map((p) => ({ x: p.price, y: p.profit }))}
                formatX={whole}
                formatY={(y) => mc(y)}
                markerX={out.best.price}
                markerLabel={`Best: ${m(out.best.price)}`}
                referenceX={currentPoint?.price}
                shade={shade}
                hoverX={hoverX}
                onHover={setHoverX}
              />
              <LineChart
                title="Occupancy by price"
                points={out.points.map((p) => ({ x: p.price, y: p.occupancy }))}
                formatX={whole}
                formatY={(y) => formatPercent(y, { digits: 0 })}
                yDomain={[0, 1]}
                height={180}
                markerX={out.best.price}
                referenceX={currentPoint?.price}
                shade={shade}
                hoverX={hoverX}
                onHover={setHoverX}
              />
              <p className="text-xs text-muted">
                Filled marker: best tested price. Hollow marker: your current price. The shaded band marks prices where modelled
                demand exceeds capacity: capacity is full and price is being left on the table.
              </p>
              <button type="button" className="text-sm font-semibold text-link underline" onClick={() => setShowTable((s) => !s)} aria-expanded={showTable}>
                {showTable ? "Hide" : "Show"} data table
              </button>
              {showTable && (
                <div className="overflow-x-auto">
                  <table className="num w-full text-sm">
                    <caption className="sr-only">Revenue, variable cost, contribution, profit and occupancy at each tested price</caption>
                    <thead className="text-left text-muted">
                      <tr>
                        <th className="py-1 pr-3">Price</th>
                        <th className="py-1 pr-3 text-right">Occupancy</th>
                        <th className="py-1 pr-3 text-right">Revenue</th>
                        <th className="py-1 pr-3 text-right">Variable cost</th>
                        <th className="py-1 pr-3 text-right">Contribution</th>
                        <th className="py-1 text-right">Profit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {out.points.map((p) => (
                        <tr key={p.price} className={`border-t border-rule ${p.price === out.best.price ? "font-semibold text-heading" : ""}`}>
                          <td className="py-1 pr-3">{m(p.price)}{p.price === out.best.price ? " (best)" : ""}</td>
                          <td className="py-1 pr-3 text-right">{formatPercent(p.occupancy)}</td>
                          <td className="py-1 pr-3 text-right">{mc(p.revenue)}</td>
                          <td className="py-1 pr-3 text-right">{mc(p.variableCost)}</td>
                          <td className="py-1 pr-3 text-right">{mc(p.contribution)}</td>
                          <td className="py-1 text-right">{mc(p.profit)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
          {result.status === "ok" && <Notices warnings={result.warnings} assumptions={result.assumptions} />}
          <Toolbar
            tool="Optimal Occupancy Simulator"
            fileName="optimal-occupancy"
            onReset={() => {
              setForm(DEFAULTS);
              setCurrency("USD");
            }}
            exportRows={[
              ["Units per day", form.unitsPerDay],
              [`Variable cost (${currency})`, form.variableCost],
              [`Fixed annual cost (${currency})`, form.fixedCost],
              [`Demand: occupancy ${form.occupancyAtAnchor}% at price`, form.anchorPrice],
              ["Occupancy lost per $1 (pts)", form.slope],
              ...(out
                ? out.points.map(
                    (p) =>
                      [`Price ${p.price}`, `occupancy ${formatPercent(p.occupancy)}; profit ${p.profit.toFixed(0)}`] as [string, string],
                  )
                : []),
            ]}
          />
          <p className="text-xs text-muted">
            Demand at a price: occupancy = {formatPercent(demand.occupancyAtAnchor || 0)} at {m(demand.anchorPrice || 0)}, falling{" "}
            {form.slope} points per $1 (clamped to 0–100%). For example, at {m(demand.anchorPrice + 10 || 0)} it is{" "}
            {formatPercent(Math.min(1, Math.max(0, demandOccupancy(demand, demand.anchorPrice + 10))))}.
          </p>
        </div>
      </div>
    </Panel>
  );
}
