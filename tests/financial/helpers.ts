import { expect } from "vitest";
import type { FieldIssue, Notice, Result } from "@/lib/finance";

/** Assert a result computed and return its value. */
export function value<T>(r: Result<T>): T {
  if (r.status !== "ok") {
    throw new Error(`Expected ok, got ${r.status}: ${JSON.stringify(r.status === "invalid" ? r.issues : r.reason)}`);
  }
  return r.value;
}

/** Assert a result is undefined and return its reason. */
export function reason<T>(r: Result<T>): Notice {
  if (r.status !== "undefined") throw new Error(`Expected undefined, got ${r.status}`);
  expect(r.reason.message.length).toBeGreaterThan(0);
  return r.reason;
}

/** Assert a result is invalid and return its issues. */
export function issues<T>(r: Result<T>): FieldIssue[] {
  if (r.status !== "invalid") throw new Error(`Expected invalid, got ${r.status}`);
  expect(r.issues.length).toBeGreaterThan(0);
  return r.issues;
}

export const M = 1_000_000;
