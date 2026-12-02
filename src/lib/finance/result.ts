/**
 * Result types shared by every calculation in the finance engine.
 *
 * Rules (docs/financial-methodology.md §7):
 * - Never return NaN, Infinity or a silently clamped number.
 * - A value that cannot be computed is `status: "undefined"` with a reason.
 * - Bad input is `status: "invalid"` with field-level issues.
 */

/** Version of docs/financial-methodology.md that these formulas implement. */
export const METHODOLOGY_VERSION = "1.0.0";

export type Unit =
  | "ratio"
  | "currency"
  | "currency/year"
  | "currency/month"
  | "currency/day"
  | "currency/unit"
  | "units"
  | "unit-time"
  | "months"
  | "days";

export interface Notice {
  /** Stable machine-readable code, e.g. `capital-light`. */
  code: string;
  /** Plain-English explanation suitable for display. */
  message: string;
}

export interface FieldIssue {
  /** Input field the issue refers to (dot path for nested fields). */
  field: string;
  code: string;
  message: string;
}

interface Meta {
  unit: Unit;
  formulaVersion: string;
  assumptions: string[];
  warnings: Notice[];
}

export interface Computed<T> extends Meta {
  status: "ok";
  value: T;
}

export interface Undefined extends Meta {
  status: "undefined";
  value: null;
  reason: Notice;
}

export interface Invalid {
  status: "invalid";
  value: null;
  issues: FieldIssue[];
}

/** Outcome of a single calculation. */
export type Result<T = number> = Computed<T> | Undefined | Invalid;

/** Outcome that has passed validation (used for components of a larger result). */
export type ValidResult<T = number> = Computed<T> | Undefined;

export interface MetaOptions {
  assumptions?: string[];
  warnings?: Notice[];
}

export function ok<T>(value: T, unit: Unit, opts: MetaOptions = {}): Computed<T> {
  return {
    status: "ok",
    value,
    unit,
    formulaVersion: METHODOLOGY_VERSION,
    assumptions: opts.assumptions ?? [],
    warnings: opts.warnings ?? [],
  };
}

export function undef(reason: Notice, unit: Unit, opts: MetaOptions = {}): Undefined {
  return {
    status: "undefined",
    value: null,
    reason,
    unit,
    formulaVersion: METHODOLOGY_VERSION,
    assumptions: opts.assumptions ?? [],
    warnings: opts.warnings ?? [],
  };
}

export function invalid(issues: FieldIssue[]): Invalid {
  return { status: "invalid", value: null, issues };
}

/**
 * Divide `numerator` by `denominator`, returning `undefined` with the given
 * reason when the denominator is zero. Never yields NaN or Infinity.
 */
export function safeDivide(
  numerator: number,
  denominator: number,
  unit: Unit,
  reasonWhenZero: Notice,
  opts: MetaOptions = {},
): ValidResult {
  if (denominator === 0) return undef(reasonWhenZero, unit, opts);
  return ok(numerator / denominator, unit, opts);
}
