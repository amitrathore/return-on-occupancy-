/**
 * Shared building blocks for calculators (brief §13.1): labelled numeric inputs
 * with validation messages, results, notices, reset, copy and CSV export.
 * All arithmetic lives in the finance engine; these components only collect
 * input and present output. Nothing is sent anywhere: calculations run locally.
 */
import { useId, useState, type ReactNode } from "react";
import type { FieldIssue, Notice } from "@/lib/finance";
import { formatCurrency } from "@/lib/formatting";

export const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "INR", "JPY", "SGD", "AED"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Inputs are held as strings so partially typed or invalid values can be shown and explained. */
export type FormState<K extends string> = Record<K, string>;

export function toNumber(value: string): number {
  if (value.trim() === "") return Number.NaN;
  return Number(value.replace(/,/g, ""));
}

export function issueFor(issues: FieldIssue[], field: string): string | undefined {
  return issues.find((i) => i.field === field || i.field.startsWith(`${field}.`))?.message;
}

interface NumberFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  help?: string;
  error?: string | undefined;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  /** Optional slider range shown under the input. */
  slider?: { min: number; max: number; step: number };
}

export function NumberField({ label, value, onChange, help, error, prefix, suffix, step, min, slider }: NumberFieldProps) {
  const id = useId();
  const describedBy = [help ? `${id}-help` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  const numeric = toNumber(value);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-heading">
        {label}
      </label>
      <div
        className={`mt-1.5 flex items-center rounded-md border bg-bg focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[var(--focus)] ${
          error ? "border-down" : "border-control"
        }`}
      >
        {prefix && <span className="pl-3 text-sm text-muted">{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          className="num w-full bg-transparent px-3 py-2 text-heading outline-none"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          data-step={step}
          data-min={min}
        />
        {suffix && <span className="pr-3 text-sm whitespace-nowrap text-muted">{suffix}</span>}
      </div>
      {slider && (
        <input
          type="range"
          aria-label={`${label} slider`}
          className="mt-2 w-full accent-[var(--color-evergreen-700)]"
          min={slider.min}
          max={slider.max}
          step={slider.step}
          value={Number.isFinite(numeric) ? Math.min(slider.max, Math.max(slider.min, numeric)) : slider.min}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {help && (
        <p id={`${id}-help`} className="mt-1 text-xs text-muted">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-down">
          <span aria-hidden="true">⚠ </span>
          {error}
        </p>
      )}
    </div>
  );
}

interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  help?: string;
}

export function SelectField<T extends string>({ label, value, options, onChange, help }: SelectFieldProps<T>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-heading">
        {label}
      </label>
      <select
        id={id}
        className="mt-1.5 block w-full rounded-md border border-control bg-bg px-3 py-2 text-heading"
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        aria-describedby={help ? `${id}-help` : undefined}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {help && (
        <p id={`${id}-help`} className="mt-1 text-xs text-muted">
          {help}
        </p>
      )}
    </div>
  );
}

export function CurrencySelect({ value, onChange }: { value: Currency; onChange: (c: Currency) => void }) {
  return (
    <SelectField
      label="Currency"
      value={value}
      onChange={onChange}
      options={CURRENCIES.map((c) => ({ value: c, label: c }))}
      help="Changes formatting only. No exchange-rate conversion."
    />
  );
}

export interface Preset<K extends string> {
  label: string;
  values: Partial<FormState<K>> & Record<string, string>;
}

export function Presets<K extends string>({ presets, onApply }: { presets: Preset<K>[]; onApply: (p: Preset<K>) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Industry presets">
      <span className="text-sm text-muted">Presets:</span>
      {presets.map((p) => (
        <button
          key={p.label}
          type="button"
          onClick={() => onApply(p)}
          className="rounded-full border border-control px-3 py-1 text-sm text-heading hover:bg-surface-muted"
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

export interface OutputRow {
  label: string;
  /** Formatted value, or null when undefined. */
  value: string | null;
  /** Shown when value is null. */
  note?: string | undefined;
  emphasis?: boolean;
  help?: string;
}

export function Results({ title, rows, live = true }: { title: string; rows: OutputRow[]; live?: boolean }) {
  return (
    <section aria-label={title} aria-live={live ? "polite" : undefined}>
      <h3 className="eyebrow">{title}</h3>
      <dl className="mt-3 divide-y divide-[var(--rule)]">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className={r.emphasis ? "font-semibold text-heading" : "text-sm text-text"}>
              {r.label}
              {r.help && <span className="block text-xs font-normal text-muted">{r.help}</span>}
            </dt>
            <dd className={`num text-right ${r.emphasis ? "text-2xl font-semibold text-heading" : "text-heading"}`}>
              {r.value ?? <span className="text-sm text-muted italic">{r.note ?? "Not defined"}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Notices({ warnings, assumptions }: { warnings: Notice[]; assumptions: string[] }) {
  return (
    <div className="space-y-3 text-sm">
      {warnings.length > 0 && (
        <ul className="space-y-2">
          {warnings.map((w) => (
            <li key={w.code} className="rounded-md border border-warn/40 bg-surface-muted px-3 py-2 text-text">
              <span aria-hidden="true" className="font-semibold text-warn">
                ⚠{" "}
              </span>
              <span className="sr-only">Warning: </span>
              {w.message}
            </li>
          ))}
        </ul>
      )}
      {assumptions.length > 0 && (
        <details className="rounded-md border border-rule px-3 py-2">
          <summary className="cursor-pointer font-semibold text-heading">Assumptions and limitations</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
            {assumptions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export function InvalidSummary({ issues }: { issues: FieldIssue[] }) {
  if (issues.length === 0) return null;
  return (
    <div role="alert" className="rounded-md border border-down/50 px-4 py-3 text-sm">
      <p className="font-semibold text-down">Check the highlighted inputs:</p>
      <ul className="mt-1 list-disc pl-5">
        {issues.map((i) => (
          <li key={`${i.field}-${i.code}`}>{i.message}</li>
        ))}
      </ul>
    </div>
  );
}

/** Reset, copy results as text, and download inputs and results as CSV. */
export function Toolbar({
  onReset,
  exportRows,
  fileName,
  tool,
}: {
  onReset: () => void;
  exportRows: [string, string][];
  fileName: string;
  tool: string;
}) {
  const [copied, setCopied] = useState(false);
  const text = [`${tool} (returnonoccupancy.com)`, ...exportRows.map(([k, v]) => `${k}: ${v}`), "Hypothetical illustration; not financial advice."].join("\n");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  const csv = () => {
    const quote = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const body = [["Item", "Value"], ...exportRows].map((r) => r.map(quote).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const btn = "rounded-md border border-control px-3 py-1.5 text-sm text-heading hover:bg-surface-muted";
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={btn} onClick={onReset}>
        Reset
      </button>
      <button type="button" className={btn} onClick={copy} aria-live="polite">
        {copied ? "Copied" : "Copy results"}
      </button>
      <button type="button" className={btn} onClick={csv}>
        Download CSV
      </button>
    </div>
  );
}

/** Currency for display: whole units for large amounts, minor units for small ones. */
export function money(value: number, currency: Currency, compact = false): string {
  if (compact) return formatCurrency(value, { currency, compact: true });
  return Math.abs(value) >= 1000 ? formatCurrency(value, { currency, digits: 0 }) : formatCurrency(value, { currency });
}

export function Panel({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-rule bg-surface p-5 shadow-sm sm:p-8">{children}</div>;
}
