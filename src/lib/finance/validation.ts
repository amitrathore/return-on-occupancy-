import type { FieldIssue } from "./result";

/**
 * Small, dependency-free input validator. Calculators run in the browser, so
 * the engine avoids shipping a schema library to every tool page.
 */
export class Validator {
  readonly issues: FieldIssue[] = [];

  /** Value must be a finite number. Returns true when valid. */
  finite(field: string, value: unknown): value is number {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      this.issues.push({ field, code: "not-a-number", message: `${label(field)} must be a number.` });
      return false;
    }
    return true;
  }

  /** Finite and >= 0. */
  nonNegative(field: string, value: unknown): value is number {
    if (!this.finite(field, value)) return false;
    if (value < 0) {
      this.issues.push({ field, code: "negative", message: `${label(field)} cannot be negative.` });
      return false;
    }
    return true;
  }

  /** Finite and > 0. */
  positive(field: string, value: unknown): value is number {
    if (!this.finite(field, value)) return false;
    if (value <= 0) {
      this.issues.push({ field, code: "not-positive", message: `${label(field)} must be greater than zero.` });
      return false;
    }
    return true;
  }

  /** Finite and within [min, max]. */
  between(field: string, value: unknown, min: number, max: number): value is number {
    if (!this.finite(field, value)) return false;
    if (value < min || value > max) {
      this.issues.push({
        field,
        code: "out-of-range",
        message: `${label(field)} must be between ${min} and ${max}.`,
      });
      return false;
    }
    return true;
  }

  /** Record a custom issue. */
  fail(field: string, code: string, message: string): void {
    this.issues.push({ field, code, message });
  }

  get valid(): boolean {
    return this.issues.length === 0;
  }
}

/** `occupiedUnitTime` -> `Occupied unit time`. */
function label(field: string): string {
  const last = field.split(".").pop() ?? field;
  const words = last.replace(/([A-Z])/g, " $1").toLowerCase().trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
