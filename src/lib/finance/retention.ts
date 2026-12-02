/**
 * Retention and occupant lifetime value (brief §13.7).
 *
 * Contribution = revenue × contribution margin (before acquisition cost).
 * Replacing an occupant costs acquisition + turnover + the contribution lost
 * while the unit is vacant between occupants.
 */

import { invalid, ok, safeDivide, type Result, type ValidResult } from "./result";
import { Validator } from "./validation";

export interface RetentionInput {
  /** Average occupancy revenue per occupant per month. */
  monthlyRevenue: number;
  /** Contribution margin on that revenue, 0..1 (excludes acquisition cost). */
  contributionMargin: number;
  /** Expected occupancy duration in months. */
  expectedDurationMonths: number;
  /** Fully loaded acquisition cost per new occupant. */
  acquisitionCost: number;
  /** Turnover cost per move-out (cleaning, repairs, preparation). */
  turnoverCost: number;
  /** Average vacancy between occupants, in months. */
  vacancyBetweenOccupantsMonths: number;
  /** Optional improved duration, to value better retention. */
  improvedDurationMonths?: number;
  /** Number of units, to scale the retention impact to a portfolio. */
  units?: number;
}

export interface DurationSensitivity {
  durationMonths: number;
  netLifetimeValue: number;
  annualTurnoverCostPerUnit: number;
}

export interface RetentionOutput {
  monthlyContribution: number;
  lifetimeContribution: number;
  netLifetimeValue: number;
  /** Acquisition + turnover + contribution lost during vacancy. */
  replacementCost: number;
  /** Occupant turnovers per unit per year at the current duration. */
  turnoversPerUnitPerYear: number;
  annualReplacementCostPerUnit: number;
  /** Lifetime contribution ÷ acquisition cost. */
  lifetimeToAcquisition: ValidResult;
  improvement: {
    durationMonths: number;
    annualSavingPerUnit: number;
    annualSavingPortfolio: number | null;
  } | null;
  sensitivity: DurationSensitivity[];
}

/** Calendar-neutral: months per year is 12 (methodology §3.2). */
const MONTHS_PER_YEAR = 12;

export function retentionLifetimeValue(input: RetentionInput): Result<RetentionOutput> {
  const v = new Validator();
  v.nonNegative("monthlyRevenue", input.monthlyRevenue);
  v.between("contributionMargin", input.contributionMargin, -1, 1);
  v.positive("expectedDurationMonths", input.expectedDurationMonths);
  v.nonNegative("acquisitionCost", input.acquisitionCost);
  v.nonNegative("turnoverCost", input.turnoverCost);
  v.nonNegative("vacancyBetweenOccupantsMonths", input.vacancyBetweenOccupantsMonths);
  if (input.improvedDurationMonths !== undefined) v.positive("improvedDurationMonths", input.improvedDurationMonths);
  if (input.units !== undefined) v.nonNegative("units", input.units);
  if (!v.valid) return invalid(v.issues);

  const monthlyContribution = input.monthlyRevenue * input.contributionMargin;
  const replacementCost =
    input.acquisitionCost + input.turnoverCost + input.vacancyBetweenOccupantsMonths * monthlyContribution;

  const atDuration = (d: number) => {
    const cycle = d + input.vacancyBetweenOccupantsMonths;
    const turnovers = MONTHS_PER_YEAR / cycle;
    return {
      lifetime: monthlyContribution * d,
      net: monthlyContribution * d - input.acquisitionCost,
      turnovers,
      annualReplacement: turnovers * replacementCost,
    };
  };

  const base = atDuration(input.expectedDurationMonths);
  let improvement: RetentionOutput["improvement"] = null;
  if (input.improvedDurationMonths !== undefined) {
    const better = atDuration(input.improvedDurationMonths);
    const saving = base.annualReplacement - better.annualReplacement;
    improvement = {
      durationMonths: input.improvedDurationMonths,
      annualSavingPerUnit: saving,
      annualSavingPortfolio: input.units === undefined ? null : saving * input.units,
    };
  }

  const sensitivity = [0.5, 0.75, 1, 1.25, 1.5].map((k) => {
    const d = input.expectedDurationMonths * k;
    const r = atDuration(d);
    return { durationMonths: d, netLifetimeValue: r.net, annualTurnoverCostPerUnit: r.annualReplacement };
  });

  return ok(
    {
      monthlyContribution,
      lifetimeContribution: base.lifetime,
      netLifetimeValue: base.net,
      replacementCost,
      turnoversPerUnitPerYear: base.turnovers,
      annualReplacementCostPerUnit: base.annualReplacement,
      lifetimeToAcquisition: safeDivide(base.lifetime, input.acquisitionCost, "ratio", {
        code: "no-acquisition-cost",
        message: "Acquisition cost is zero, so the lifetime-to-acquisition ratio is undefined.",
      }),
      improvement,
      sensitivity,
    },
    "currency",
    {
      assumptions: [
        "Monthly contribution = monthly revenue × contribution margin, excluding acquisition cost.",
        "Replacement cost = acquisition cost + turnover cost + contribution lost during vacancy between occupants.",
        "Turnovers per unit per year = 12 ÷ (duration + vacancy between occupants), assuming steady state.",
        "Does not discount future cash flows.",
      ],
    },
  );
}
