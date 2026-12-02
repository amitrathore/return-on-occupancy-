/**
 * ROO Equation Explorer (homepage interactive demonstration).
 *
 * Adjust the three factors of Return on Occupancy on a hypothetical
 * 1,000-unit portfolio and see the result. All arithmetic goes through the
 * finance engine; this component only handles input and display.
 */
import { useId, useMemo, useState } from "react";
import { returnOnOccupancy } from "@/lib/finance";
import { formatCurrency, formatPercent } from "@/lib/formatting";

/** Hypothetical portfolio: 1,000 units × $1,800/month asking rent (methodology §8). */
const POTENTIAL_REVENUE = 1_000 * 12 * 1_800;

interface Factors {
  margin: number;
  economicOccupancy: number;
  capacityYield: number;
}

const BASELINE: Factors = { margin: 10.8 / 20.3, economicOccupancy: 20.3 / 21.6, capacityYield: 0.12 };

const PRESETS: { label: string; note: string; factors: Factors }[] = [
  { label: "Baseline", note: "94% economic occupancy, 53% margin.", factors: BASELINE },
  {
    label: "Buy occupancy",
    note: "Concessions and heavy marketing fill 99% of units, but realized rates and margin fall.",
    factors: { margin: 10.5 / 20.6, economicOccupancy: 20.6 / 21.6, capacityYield: 0.12 },
  },
  {
    label: "Optimize",
    note: "Better pricing and retention raise both realized revenue and margin.",
    factors: { margin: 11.8 / 21.1, economicOccupancy: 21.1 / 21.6, capacityYield: 0.12 },
  },
];

interface SliderSpec {
  key: keyof Factors;
  label: string;
  help: string;
  min: number;
  max: number;
  step: number;
}

const SLIDERS: SliderSpec[] = [
  {
    key: "margin",
    label: "Margin",
    help: "Share of realized revenue kept as NOI.",
    min: 0.2,
    max: 0.7,
    step: 0.005,
  },
  {
    key: "economicOccupancy",
    label: "Economic Occupancy",
    help: "Realized revenue as a share of potential revenue at the asking rate.",
    min: 0.8,
    max: 1.05,
    step: 0.0025,
  },
  {
    key: "capacityYield",
    label: "Capacity Yield",
    help: "Potential revenue per dollar of invested capital.",
    min: 0.06,
    max: 0.2,
    step: 0.0025,
  },
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export default function RooEquationExplorer() {
  const [f, setF] = useState<Factors>(BASELINE);
  const id = useId();

  const result = useMemo(() => {
    const occupancyRevenue = POTENTIAL_REVENUE * f.economicOccupancy;
    return returnOnOccupancy({
      lens: "asset",
      potentialRevenue: POTENTIAL_REVENUE,
      occupancyRevenue,
      noi: occupancyRevenue * f.margin,
      averageInvestedCapital: POTENTIAL_REVENUE / f.capacityYield,
    });
  }, [f]);

  const baselineRoo = BASELINE.margin * BASELINE.economicOccupancy * BASELINE.capacityYield;
  const out = result.status === "ok" ? result.value : null;
  const roo = out?.roo.status === "ok" ? out.roo.value : null;
  const delta = roo === null ? null : roo - baselineRoo;

  const set = (key: keyof Factors, value: number, spec: SliderSpec) => {
    if (!Number.isFinite(value)) return;
    setF((prev) => ({ ...prev, [key]: clamp(value, spec.min, spec.max) }));
  };

  return (
    <div className="rounded-xl border border-rule bg-surface p-5 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="eyebrow">The occupancy equation</p>
          <p className="mt-1 text-sm text-muted">Hypothetical 1,000-unit portfolio · Asset ROO</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Scenarios">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              title={p.note}
              onClick={() => setF(p.factors)}
              className="rounded-full border border-control px-3 py-1 text-sm text-heading hover:bg-surface-muted"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_auto]">
        <div className="space-y-7">
          {SLIDERS.map((spec) => {
            const value = f[spec.key];
            const inputId = `${id}-${spec.key}`;
            return (
              <div key={spec.key}>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor={inputId} className="font-semibold text-heading">
                    {spec.label}
                  </label>
                  <span className="flex items-baseline gap-1">
                    <input
                      type="number"
                      aria-label={`${spec.label}, percent`}
                      className="num w-20 rounded border border-control bg-bg px-2 py-1 text-right text-heading"
                      min={spec.min * 100}
                      max={spec.max * 100}
                      step={spec.step * 100}
                      value={(value * 100).toFixed(1)}
                      onChange={(e) => set(spec.key, Number(e.target.value) / 100, spec)}
                    />
                    <span className="text-muted">%</span>
                  </span>
                </div>
                <input
                  id={inputId}
                  type="range"
                  className="mt-3 w-full accent-[var(--color-evergreen-700)]"
                  min={spec.min}
                  max={spec.max}
                  step={spec.step}
                  value={value}
                  aria-valuetext={formatPercent(value)}
                  aria-describedby={`${inputId}-help`}
                  onChange={(e) => set(spec.key, Number(e.target.value), spec)}
                />
                <p id={`${inputId}-help`} className="mt-1 text-sm text-muted">
                  {spec.help}
                </p>
              </div>
            );
          })}
        </div>

        <div className="lg:w-72">
          <div className="rounded-lg bg-inverse p-6 text-on-inverse" aria-live="polite">
            <p className="text-sm opacity-80">Return on Occupancy</p>
            <p className="num mt-1 font-sans text-5xl font-semibold">{roo === null ? "n/m" : formatPercent(roo, { digits: 2 })}</p>
            {delta !== null && (
              <p className="num mt-2 text-sm">
                {Math.abs(delta) < 0.00005
                  ? "Same as baseline (6.00%)"
                  : `${delta > 0 ? "▲" : "▼"} ${formatPercent(Math.abs(delta) , { digits: 2 })} pts vs. baseline`}
              </p>
            )}
            <p className="num mt-4 border-t border-current/20 pt-4 text-xs opacity-80">
              {formatPercent(f.margin)} × {formatPercent(f.economicOccupancy)} × {formatPercent(f.capacityYield)}
            </p>
          </div>
          {out && (
            <dl className="num mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted">Potential revenue</dt>
              <dd className="text-right text-heading">{formatCurrency(out.annual.potentialRevenue, { compact: true })}</dd>
              <dt className="text-muted">Realized revenue</dt>
              <dd className="text-right text-heading">{formatCurrency(out.annual.realizedRevenue, { compact: true })}</dd>
              <dt className="text-muted">NOI</dt>
              <dd className="text-right text-heading">{formatCurrency(out.annual.return, { compact: true })}</dd>
              <dt className="text-muted">Invested capital</dt>
              <dd className="text-right text-heading">
                {formatCurrency(out.annual.averageInvestedCapital, { compact: true })}
              </dd>
            </dl>
          )}
        </div>
      </div>

      <p className="mt-8 text-xs text-muted">
        Hypothetical figures for illustration. ROO = NOI ÷ invested capital = Margin × Economic Occupancy × Capacity Yield.
        Not financial advice.
      </p>
    </div>
  );
}
