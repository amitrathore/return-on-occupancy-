/**
 * Integrated ROO simulator (methodology §14): one asset, a starting position
 * and scenario levers, carried through the income statement, cash flow and
 * balance sheet to Return on Occupancy and asset value.
 */
import { useEffect, useMemo, useState } from "react";
import {
  LEVER_LABELS,
  LEVER_ORDER,
  simulateScenario,
  type FactorAttribution,
  type ScenarioLevers,
  type SimulationOutput,
  type SimulatorInput,
} from "@/lib/finance";
import { formatPercent } from "@/lib/formatting";
import { SIMULATOR_PRESETS, type SimulatorPreset } from "@/data/simulator-presets";
import {
  CurrencySelect,
  InvalidSummary,
  issueFor,
  money,
  Notices,
  NumberField,
  Panel,
  toNumber,
  Toolbar,
  type Currency,
} from "./shared";

type BaseKey = Exclude<keyof SimulatorInput, "projectInvestment">;
type LeverKey = keyof ScenarioLevers;

/** Fields entered as percentages and stored as fractions. */
const PERCENT_FIELDS = new Set<BaseKey>([
  "otherVacancy",
  "rateRealization",
  "creditLoss",
  "managementFeeRate",
  "loanToCost",
  "interestRate",
  "depreciableShare",
  "taxRate",
  "capRate",
]);

interface LeverSpec {
  unit: "%" | "pts" | "days" | "currency";
  min: number;
  max: number;
  step: number;
  help: string;
}

const LEVERS: Record<LeverKey, LeverSpec> = {
  askingRateChange: { unit: "%", min: -20, max: 20, step: 0.5, help: "Change in the asking rate. Potential revenue moves with it." },
  otherVacancyChange: { unit: "pts", min: -10, max: 10, step: 0.5, help: "Vacancy not caused by turnover: demand, seasonality, offline units." },
  moveOutsChange: { unit: "%", min: -50, max: 50, step: 5, help: "Fewer move-outs means fewer empty days and fewer turn costs." },
  daysToReoccupyChange: { unit: "days", min: -120, max: 120, step: 1, help: "Faster turns and leasing shorten the empty days per move-out." },
  rateRealizationChange: { unit: "pts", min: -10, max: 10, step: 0.5, help: "Achieved rate as a share of asking, after discounts and concessions." },
  creditLossChange: { unit: "pts", min: -3, max: 3, step: 0.1, help: "Share of billed revenue never collected." },
  ancillaryChange: { unit: "%", min: -50, max: 100, step: 5, help: "Revenue per occupied unit from services beyond the space itself." },
  fixedOpexChange: { unit: "%", min: -20, max: 20, step: 1, help: "Costs that do not vary with occupancy." },
  variableCostChange: { unit: "%", min: -30, max: 30, step: 1, help: "Cost per occupied unit." },
  costPerTurnChange: { unit: "%", min: -50, max: 50, step: 5, help: "Make-ready, marketing and leasing cost per move-in." },
  projectInvestment: { unit: "currency", min: 0, max: 0, step: 0, help: "One-time capital for a project, added to the cost basis at the start of the year." },
};

const EMPTY_LEVERS = Object.fromEntries(LEVER_ORDER.map((k) => [k, "0"])) as Record<LeverKey, string>;

function baseToForm(input: SimulatorInput): Record<BaseKey, string> {
  const out = {} as Record<BaseKey, string>;
  for (const [k, v] of Object.entries(input) as [keyof SimulatorInput, number][]) {
    if (k === "projectInvestment") continue;
    out[k] = String(PERCENT_FIELDS.has(k) ? Math.round(v * 1e6) / 1e4 : v);
  }
  return out;
}

function formToBase(form: Record<BaseKey, string>): SimulatorInput {
  const out = { projectInvestment: 0 } as SimulatorInput;
  for (const k of Object.keys(form) as BaseKey[]) {
    const n = toNumber(form[k]);
    out[k] = PERCENT_FIELDS.has(k) ? n / 100 : n;
  }
  return out;
}

function formToLevers(form: Record<LeverKey, string>): ScenarioLevers {
  const out = {} as ScenarioLevers;
  for (const k of LEVER_ORDER) {
    const n = form[k].trim() === "" ? 0 : toNumber(form[k]);
    const unit = LEVERS[k].unit;
    out[k] = unit === "%" || unit === "pts" ? n / 100 : n;
  }
  return out;
}

// Share links: ?p=preset&b=<base overrides>&l=<levers>, as compact key:value lists.
function encode(values: Record<string, string>, defaults: Record<string, string>): string {
  return Object.entries(values)
    .filter(([k, v]) => v !== defaults[k])
    .map(([k, v]) => `${k}:${v}`)
    .join(",");
}
function decode<T extends Record<string, string>>(raw: string | null, into: T): T {
  if (!raw) return into;
  const out = { ...into };
  for (const pair of raw.split(",")) {
    const [k, v] = pair.split(":");
    if (k && v !== undefined && k in out && Number.isFinite(Number(v))) (out as Record<string, string>)[k] = v;
  }
  return out;
}

const BASE_GROUPS: { legend: string; fields: { key: BaseKey; label: string; kind: "money" | "pct" | "num"; suffix?: string; help?: string }[] }[] = [
  {
    legend: "Capacity and pricing",
    fields: [
      { key: "units", label: "Available units", kind: "num" },
      { key: "askingRate", label: "Asking rate per unit", kind: "money", suffix: "/ month" },
      { key: "rateRealization", label: "Rate realization", kind: "pct", help: "Achieved rate ÷ asking rate." },
      { key: "creditLoss", label: "Credit loss", kind: "pct", help: "Share of billed revenue not collected." },
      { key: "ancillaryPerOccupiedUnit", label: "Ancillary revenue per occupied unit", kind: "money", suffix: "/ month" },
    ],
  },
  {
    legend: "Occupancy",
    fields: [
      { key: "otherVacancy", label: "Other vacancy", kind: "pct", help: "Vacancy not caused by turnover." },
      { key: "moveOutsPerYear", label: "Move-outs per occupied unit per year", kind: "num" },
      { key: "daysToReoccupy", label: "Days to re-occupy", kind: "num", suffix: "days", help: "Empty days per move-out." },
    ],
  },
  {
    legend: "Operating costs",
    fields: [
      { key: "fixedOperatingExpenses", label: "Fixed operating expenses", kind: "money", suffix: "/ year" },
      { key: "variableCostPerOccupiedUnit", label: "Variable cost per occupied unit", kind: "money", suffix: "/ month" },
      { key: "costPerTurn", label: "Cost per turn", kind: "money", help: "Make-ready, marketing and leasing per move-in." },
      { key: "managementFeeRate", label: "Management fee", kind: "pct", help: "Of total revenue; imputed at market if self-managed." },
    ],
  },
  {
    legend: "Capital, financing and value",
    fields: [
      { key: "grossCapital", label: "Gross cost basis", kind: "money", help: "Undepreciated cost, including land." },
      { key: "recurringCapexPerUnit", label: "Recurring capex per unit", kind: "money", suffix: "/ year" },
      { key: "loanToCost", label: "Loan-to-cost", kind: "pct" },
      { key: "interestRate", label: "Interest rate", kind: "pct", help: "Interest-only." },
      { key: "depreciableShare", label: "Depreciable share of cost", kind: "pct" },
      { key: "usefulLifeYears", label: "Useful life", kind: "num", suffix: "years" },
      { key: "taxRate", label: "Entity income tax rate", kind: "pct", help: "0% for pass-through ownership." },
      { key: "capRate", label: "Cap rate", kind: "pct" },
    ],
  },
];

const FACTOR_LABEL: Record<FactorAttribution["factor"], string> = {
  margin: "Margin",
  economicOccupancy: "Economic Occupancy",
  ancillaryFactor: "Ancillary factor",
  capacityYield: "Capacity Yield",
};

const pct = (x: number | null, d = 1) => (x === null ? "n/m" : formatPercent(x, { digits: d }));
const pts = (x: number, d = 2) => {
  const t = Math.abs(x * 100).toFixed(d);
  return Number(t) === 0 ? `${t} pts` : `${x > 0 ? "+" : "−"}${t} pts`;
};

type Tab = "income" | "cash" | "balance";

export default function FinancialSimulator() {
  const [presetId, setPresetId] = useState(SIMULATOR_PRESETS[0]!.id);
  const preset: SimulatorPreset = SIMULATOR_PRESETS.find((p) => p.id === presetId) ?? SIMULATOR_PRESETS[0]!;
  const [base, setBase] = useState(() => baseToForm(preset.input));
  const [levers, setLevers] = useState<Record<LeverKey, string>>({ ...EMPTY_LEVERS, askingRateChange: "2", moveOutsChange: "-20", daysToReoccupyChange: "-7" });
  const [currency, setCurrency] = useState<Currency>("USD");
  const [tab, setTab] = useState<Tab>("income");
  const [copied, setCopied] = useState(false);

  // Restore a shared scenario.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const p = SIMULATOR_PRESETS.find((x) => x.id === q.get("p"));
    if (!p) return;
    setPresetId(p.id);
    setBase(decode(q.get("b"), baseToForm(p.input)));
    setLevers(decode(q.get("l"), { ...EMPTY_LEVERS }));
  }, []);

  const applyPreset = (p: SimulatorPreset) => {
    setPresetId(p.id);
    setBase(baseToForm(p.input));
  };

  const calc = useMemo(() => simulateScenario(formToBase(base), formToLevers(levers)), [base, levers]);
  const issues = calc.status === "invalid" ? calc.issues : [];
  const out = calc.status === "ok" ? calc.value : null;
  const m = (v: number) => money(v, currency);
  const capital = toNumber(base.grossCapital);
  const projectMax = Number.isFinite(capital) && capital > 0 ? Math.round(capital * 0.2) : 1_000_000;

  const shareUrl = () => {
    const q = new URLSearchParams({ p: presetId });
    const b = encode(base, baseToForm(preset.input));
    const l = encode(levers, EMPTY_LEVERS);
    if (b) q.set("b", b);
    if (l) q.set("l", l);
    return `${window.location.origin}${window.location.pathname}?${q.toString()}`;
  };
  const share = async () => {
    const url = shareUrl();
    window.history.replaceState(null, "", url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const leverFields = LEVER_ORDER.map((k) => {
    const spec = LEVERS[k];
    const isMoney = spec.unit === "currency";
    return (
      <NumberField
        key={k}
        label={LEVER_LABELS[k]}
        value={levers[k]}
        onChange={(v) => setLevers((l) => ({ ...l, [k]: v }))}
        help={spec.help}
        error={issueFor(issues, `scenario.${leverTarget(k)}`)}
        {...(isMoney ? { prefix: currency } : { suffix: spec.unit === "%" ? "% change" : spec.unit === "pts" ? "pts" : "days" })}
        slider={isMoney ? { min: 0, max: projectMax, step: Math.max(1, Math.round(projectMax / 100)) } : { min: spec.min, max: spec.max, step: spec.step }}
      />
    );
  });

  const exportRows: [string, string][] = out
    ? [
        ["Industry starting point", preset.label],
        ...statementRows(out.baseline, out.scenario, "income").map(([label, b, s]) => [label, `${m(b)} → ${m(s)}`] as [string, string]),
        ["Asset ROO", `${pct(out.baseline.roo.roo.value, 2)} → ${pct(out.scenario.roo.roo.value, 2)}`],
        ["Asset value", `${val(out.baseline, m)} → ${val(out.scenario, m)}`],
        ...LEVER_ORDER.filter((k) => levers[k] !== "0" && levers[k].trim() !== "").map((k) => [`Lever: ${LEVER_LABELS[k]}`, levers[k]] as [string, string]),
      ]
    : [];

  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Industry starting points">
        <span className="text-sm text-muted">Start from:</span>
        {SIMULATOR_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === presetId}
            onClick={() => applyPreset(p)}
            className={`rounded-full border px-3 py-1 text-sm ${p.id === presetId ? "border-evergreen-700 bg-evergreen-700 text-white" : "border-control text-heading hover:bg-surface-muted"}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">
        {preset.description} One unit is one {preset.unit}{preset.turn === "move-out" ? "" : `; a move-out is a ${preset.turn}`}.{" "}
        <a href={`/industries/${preset.industry}`}>Read the {preset.label.toLowerCase()} guide</a>.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-6">
          <section aria-labelledby="levers-heading" className="space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <h3 id="levers-heading" className="eyebrow">Scenario levers</h3>
              <button type="button" className="text-sm text-muted underline" onClick={() => setLevers({ ...EMPTY_LEVERS })}>
                Clear levers
              </button>
            </div>
            {leverFields}
          </section>

          <details className="rounded-lg border border-rule px-4 py-3">
            <summary className="cursor-pointer font-semibold text-heading">Starting position: {preset.label}</summary>
            <div className="mt-4 space-y-6">
              <CurrencySelect value={currency} onChange={setCurrency} />
              {BASE_GROUPS.map((g) => (
                <fieldset key={g.legend} className="space-y-4">
                  <legend className="eyebrow">{g.legend}</legend>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {g.fields.map((f) => (
                      <NumberField
                        key={f.key}
                        label={f.label}
                        value={base[f.key]}
                        onChange={(v) => setBase((b) => ({ ...b, [f.key]: v }))}
                        error={issueFor(issues, f.key)}
                        {...(f.help ? { help: f.help } : {})}
                        {...(f.kind === "money" ? { prefix: currency } : {})}
                        {...(f.kind === "pct" ? { suffix: "%" } : f.suffix ? { suffix: f.suffix } : {})}
                      />
                    ))}
                  </div>
                </fieldset>
              ))}
              <button type="button" className="text-sm text-muted underline" onClick={() => applyPreset(preset)}>
                Restore the {preset.label.toLowerCase()} starting position
              </button>
            </div>
          </details>
        </div>

        <div className="space-y-8">
          <InvalidSummary issues={issues} />
          {out && (
            <>
              <Headline out={out} m={m} />
              <Attribution out={out} />
              <Bridge out={out} m={m} />
              <section aria-labelledby="statements-heading">
                <h3 id="statements-heading" className="eyebrow">Financial statements, year one</h3>
                <div role="tablist" aria-label="Financial statements" className="mt-3 flex gap-1 border-b border-rule">
                  {(
                    [
                      ["income", "Income statement"],
                      ["cash", "Cash flow"],
                      ["balance", "Balance sheet"],
                    ] as [Tab, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      role="tab"
                      type="button"
                      id={`tab-${id}`}
                      aria-selected={tab === id}
                      aria-controls="statement-panel"
                      onClick={() => setTab(id)}
                      className={`-mb-px border-b-2 px-3 py-2 text-sm ${tab === id ? "border-evergreen-700 font-semibold text-heading" : "border-transparent text-muted"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div id="statement-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="overflow-x-auto" tabIndex={0}>
                  <StatementTable rows={statementRows(out.baseline, out.scenario, tab)} m={m} />
                </div>
              </section>
              <Notices warnings={dedupe([...out.baseline.roo.roo.warnings, ...(calc.status === "ok" ? calc.warnings : [])])} assumptions={calc.status === "ok" ? calc.assumptions : []} />
            </>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={share} aria-live="polite" className="rounded-md border border-control px-3 py-1.5 text-sm text-heading hover:bg-surface-muted">
              {copied ? "Link copied" : "Copy link to this scenario"}
            </button>
            <Toolbar
              tool="Integrated ROO Simulator"
              fileName="roo-simulation"
              onReset={() => {
                applyPreset(SIMULATOR_PRESETS[0]!);
                setLevers({ ...EMPTY_LEVERS });
                setCurrency("USD");
              }}
              exportRows={exportRows}
            />
          </div>
        </div>
      </div>
    </Panel>
  );
}

/** Field name the engine reports for a lever's out-of-range result. */
function leverTarget(k: LeverKey): string {
  const map: Record<LeverKey, keyof SimulatorInput> = {
    askingRateChange: "askingRate",
    otherVacancyChange: "otherVacancy",
    moveOutsChange: "moveOutsPerYear",
    daysToReoccupyChange: "daysToReoccupy",
    rateRealizationChange: "rateRealization",
    creditLossChange: "creditLoss",
    ancillaryChange: "ancillaryPerOccupiedUnit",
    fixedOpexChange: "fixedOperatingExpenses",
    variableCostChange: "variableCostPerOccupiedUnit",
    costPerTurnChange: "costPerTurn",
    projectInvestment: "projectInvestment",
  };
  return map[k];
}

function dedupe<T extends { code: string }>(xs: T[]): T[] {
  return xs.filter((x, i) => xs.findIndex((y) => y.code === x.code) === i);
}

const val = (o: SimulationOutput, m: (v: number) => string) => (o.valuation.assetValue === null ? "n/m" : m(o.valuation.assetValue));

function Headline({ out, m }: { out: { baseline: SimulationOutput; scenario: SimulationOutput }; m: (v: number) => string }) {
  const b = out.baseline;
  const s = out.scenario;
  const eq = (o: SimulationOutput) => {
    const f = o.roo.factors;
    const parts = [pct(f.margin.value), pct(f.economicOccupancy.value)];
    if (o.income.ancillaryRevenue > 0 && f.ancillaryFactor.value !== null) parts.push(f.ancillaryFactor.value.toFixed(3));
    parts.push(pct(f.capacityYield.value));
    return parts.join(" × ");
  };
  const delta = (x: number | null, y: number | null) => (x === null || y === null ? "" : pts(y - x));
  const cards: { label: string; b: string; s: string; d: string }[] = [
    { label: "Net operating income", b: m(b.income.noi), s: m(s.income.noi), d: signedMoney(s.income.noi - b.income.noi, m) },
    { label: "Asset value", b: val(b, m), s: val(s, m), d: b.valuation.assetValue !== null && s.valuation.assetValue !== null ? signedMoney(s.valuation.assetValue - b.valuation.assetValue, m) : "" },
    { label: "Physical occupancy", b: pct(b.drivers.physicalOccupancy), s: pct(s.drivers.physicalOccupancy), d: pts(s.drivers.physicalOccupancy - b.drivers.physicalOccupancy, 1) },
    { label: "Cash-on-cash return", b: pct(b.valuation.cashOnCash), s: pct(s.valuation.cashOnCash), d: delta(b.valuation.cashOnCash, s.valuation.cashOnCash) },
  ];
  return (
    <section aria-label="Scenario results" aria-live="polite" className="space-y-4">
      <div className="rounded-lg bg-inverse p-6 text-on-inverse">
        <p className="text-sm opacity-80">Asset Return on Occupancy</p>
        <p className="num mt-1 text-4xl font-semibold sm:text-5xl">
          <span className="opacity-70">{pct(b.roo.roo.value, 2)}</span> <span aria-hidden="true">→</span>
          <span className="sr-only"> to </span> {pct(s.roo.roo.value, 2)}
        </p>
        <p className="num mt-2 text-sm opacity-80">{delta(b.roo.roo.value, s.roo.roo.value)}</p>
        <p className="num mt-3 text-xs opacity-80">Baseline = {eq(b)}</p>
        <p className="num text-xs opacity-80">Scenario = {eq(s)}</p>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-rule p-4">
            <dt className="text-xs text-muted">{c.label}</dt>
            <dd className="num mt-1 text-lg font-semibold text-heading">{c.s}</dd>
            <dd className="num text-xs text-muted">
              from {c.b} {c.d && <span>({c.d})</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function signedMoney(x: number, m: (v: number) => string): string {
  if (Math.abs(x) < 0.5) return "no change";
  return `${x > 0 ? "+" : "−"}${m(Math.abs(x))}`;
}

function Bars({ items }: { items: { label: string; value: number; text: string }[] }) {
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 1e-12);
  return (
    <ul className="mt-3 space-y-2">
      {items.map((i) => (
        <li key={i.label} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="text-text">{i.label}</span>
          <span className="relative h-2.5 rounded-full bg-surface-muted" aria-hidden="true">
            <span
              className={`absolute top-0 h-2.5 rounded-full ${i.value >= 0 ? "left-1/2 bg-evergreen-700" : "right-1/2 bg-down"}`}
              style={{ width: `${Math.abs(i.value) < max * 0.01 ? 0 : (Math.abs(i.value) / max) * 50}%` }}
            />
          </span>
          <span className={`num text-right ${i.value > -1e-9 ? "text-heading" : "text-down"}`}>{i.text}</span>
        </li>
      ))}
    </ul>
  );
}

function Attribution({ out }: { out: { attribution: FactorAttribution[] | null } }) {
  if (!out.attribution) {
    return (
      <section aria-labelledby="attr-heading">
        <h3 id="attr-heading" className="eyebrow">What moved ROO</h3>
        <p className="mt-2 text-sm text-muted">Factor attribution needs positive ROO and factors in both baseline and scenario.</p>
      </section>
    );
  }
  return (
    <section aria-labelledby="attr-heading">
      <h3 id="attr-heading" className="eyebrow">What moved ROO</h3>
      <Bars items={out.attribution.map((a) => ({ label: FACTOR_LABEL[a.factor], value: a.contribution, text: pts(a.contribution) }))} />
    </section>
  );
}

function Bridge({ out, m }: { out: { bridge: { lever: LeverKey; noiChange: number }[] }; m: (v: number) => string }) {
  return (
    <section aria-labelledby="bridge-heading">
      <h3 id="bridge-heading" className="eyebrow">What moved NOI</h3>
      {out.bridge.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Move a lever to see its effect on NOI.</p>
      ) : (
        <>
          <Bars items={out.bridge.map((b) => ({ label: LEVER_LABELS[b.lever], value: b.noiChange, text: signedMoney(b.noiChange, m) }))} />
          <p className="mt-2 text-xs text-muted">Levers are applied one at a time in the order listed; the steps add up to the total change.</p>
        </>
      )}
    </section>
  );
}

type Row = [label: string, baseline: number, scenario: number, opts?: { strong?: boolean }];

function statementRows(b: SimulationOutput, s: SimulationOutput, tab: Tab): Row[] {
  if (tab === "income") {
    const k = (key: keyof SimulationOutput["income"]) => [b.income[key], s.income[key]] as const;
    return [
      ["Potential revenue", ...k("potentialRevenue")],
      ["Vacancy loss", ...neg(k("vacancyLoss"))],
      ["Discounts and concessions", ...neg(k("concessionLoss"))],
      ["Credit loss", ...neg(k("creditLoss"))],
      ["Occupancy revenue", ...k("occupancyRevenue"), { strong: true }],
      ["Ancillary revenue", ...k("ancillaryRevenue")],
      ["Total revenue", ...k("totalRevenue"), { strong: true }],
      ["Fixed operating expenses", ...neg(k("fixedOperatingExpenses"))],
      ["Variable operating expenses", ...neg(k("variableOperatingExpenses"))],
      ["Turnover costs", ...neg(k("turnoverCosts"))],
      ["Management fee", ...neg(k("managementFee"))],
      ["Net operating income", ...k("noi"), { strong: true }],
      ["Depreciation", ...neg(k("depreciation"))],
      ["Interest", ...neg(k("interest"))],
      ["Income tax", ...neg(k("incomeTax"))],
      ["Net income", ...k("netIncome"), { strong: true }],
    ];
  }
  if (tab === "cash") {
    const k = (key: keyof SimulationOutput["cashFlow"]) => [b.cashFlow[key], s.cashFlow[key]] as const;
    return [
      ["Net income", ...k("netIncome")],
      ["Add back depreciation", ...k("depreciation")],
      ["Operating cash flow", ...k("operatingCashFlow"), { strong: true }],
      ["Recurring capex", ...neg(k("recurringCapex"))],
      ["Project investment", ...neg(k("projectInvestment"))],
      ["Investing cash flow", ...k("investingCashFlow"), { strong: true }],
      ["Debt drawn", ...k("debtDrawn")],
      ["Equity contributed", ...k("equityContributed")],
      ["Financing cash flow", ...k("financingCashFlow"), { strong: true }],
      ["Net cash flow", ...k("netCashFlow"), { strong: true }],
      ["Recurring free cash flow to owners", ...k("recurringFreeCashFlow")],
    ];
  }
  const k = (key: keyof SimulationOutput["balanceSheet"]) => [b.balanceSheet[key], s.balanceSheet[key]] as const;
  return [
    ["Property at cost", ...k("propertyAtCost")],
    ["Accumulated depreciation", ...neg(k("accumulatedDepreciation"))],
    ["Net property", ...k("netProperty")],
    ["Cash", ...k("cash")],
    ["Total assets", ...k("totalAssets"), { strong: true }],
    ["Debt", ...k("debt")],
    ["Contributed equity", ...k("contributedEquity")],
    ["Retained earnings", ...k("retainedEarnings")],
    ["Total liabilities and equity", ...k("totalLiabilitiesAndEquity"), { strong: true }],
  ];
}

function neg(pair: readonly [number, number]): [number, number] {
  return [-pair[0], -pair[1]];
}

function StatementTable({ rows, m }: { rows: Row[]; m: (v: number) => string }) {
  return (
    <table className="mt-2 w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-muted">
          <th scope="col" className="py-2 font-normal">Line item</th>
          <th scope="col" className="py-2 text-right font-normal">Baseline</th>
          <th scope="col" className="py-2 text-right font-normal">Scenario</th>
          <th scope="col" className="py-2 text-right font-normal">Change</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, b, s, opts]) => {
          const d = s - b;
          return (
            <tr key={label} className={`border-t border-rule ${opts?.strong ? "font-semibold text-heading" : ""}`}>
              <th scope="row" className={`py-2 pr-3 text-left ${opts?.strong ? "font-semibold" : "font-normal"}`}>{label}</th>
              <td className="num py-2 text-right">{fmt(b, m)}</td>
              <td className="num py-2 text-right">{fmt(s, m)}</td>
              <td className={`num py-2 text-right ${d < -0.5 ? "text-down" : ""}`}>{Math.abs(d) < 0.5 ? "–" : signedMoney(d, m)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function fmt(x: number, m: (v: number) => string): string {
  if (Math.abs(x) < 0.5) return "–";
  return x < 0 ? `(${m(-x)})` : m(x);
}

