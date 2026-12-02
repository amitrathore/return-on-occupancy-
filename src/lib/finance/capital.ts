/**
 * Average invested capital for a period (methodology §6, D2).
 */

import { invalid, ok, type Notice, type Result } from "./result";
import { Validator } from "./validation";

export interface CapitalEvent {
  /** Days from period start at which the capital change takes effect (0..periodDays). */
  dayOffset: number;
  /** Capital added (positive) or removed (negative). */
  amount: number;
}

export interface AverageCapitalInput {
  begin: number;
  /** Required when no events are given. Ignored (derived) when events are given. */
  end?: number;
  /** Mid-period capital events. When present, a time-weighted average is used. */
  events?: CapitalEvent[];
  /** Period length in days; required when events are given. */
  periodDays?: number;
}

/** Threshold above which a simple average triggers a time-weighting suggestion (D2). */
export const LARGE_CAPITAL_CHANGE = 0.1;

export function averageInvestedCapital(input: AverageCapitalInput): Result {
  const v = new Validator();
  v.finite("begin", input.begin);

  if (input.events && input.events.length > 0) {
    if (v.positive("periodDays", input.periodDays)) {
      input.events.forEach((e, i) => {
        v.between(`events.${i}.dayOffset`, e.dayOffset, 0, input.periodDays!);
        v.finite(`events.${i}.amount`, e.amount);
      });
    }
    if (!v.valid) return invalid(v.issues);
    const days = input.periodDays!;
    const weighted = input.events.reduce(
      (sum, e) => sum + e.amount * ((days - e.dayOffset) / days),
      input.begin,
    );
    return ok(weighted, "currency", {
      assumptions: ["Time-weighted average invested capital over the period."],
    });
  }

  v.finite("end", input.end);
  if (!v.valid) return invalid(v.issues);
  const end = input.end!;
  const warnings: Notice[] = [];
  if (input.begin !== 0 && Math.abs(end - input.begin) / Math.abs(input.begin) > LARGE_CAPITAL_CHANGE) {
    warnings.push({
      code: "large-capital-change",
      message:
        "Invested capital changed by more than 10% during the period. If the change happened mid-period, a time-weighted average is more accurate.",
    });
  }
  return ok((input.begin + end) / 2, "currency", {
    assumptions: ["Average invested capital = (beginning + ending) / 2."],
    warnings,
  });
}
