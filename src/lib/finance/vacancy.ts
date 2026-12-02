/**
 * Cost of vacancy (brief §13.2).
 *
 * Gross vacancy loss is theoretical: it assumes every vacant unit could be
 * filled at the asking rate. Lost contribution subtracts costs that are avoided
 * while a unit is vacant. Neither is recoverable profit until demand is assessed.
 */

import { invalid, ok, type Result } from "./result";
import { Validator } from "./validation";

export type RatePeriod = "day" | "night" | "month" | "year";

/** Rate periods per year. Days use 365 (methodology §3.2); months use 12 calendar months. */
const PERIODS_PER_YEAR: Record<RatePeriod, number> = { day: 365, night: 365, month: 12, year: 1 };

export interface VacancyCostInput {
  totalCapacity: number;
  availableCapacity: number;
  occupiedUnits: number;
  /** Asking rate per unit per `ratePeriod`. */
  referenceRate: number;
  ratePeriod: RatePeriod;
  /** Variable cost per vacant unit per `ratePeriod` that is avoided while vacant (e.g. utilities, cleaning). */
  avoidableCostPerVacantUnit?: number;
  /** Optional target physical occupancy (0..1) to estimate the improvement from reducing vacancy. */
  targetOccupancy?: number;
}

export interface Amounts {
  perRatePeriod: number;
  perDay: number;
  perMonth: number;
  perYear: number;
}

export interface VacancyCostOutput {
  vacantUnits: number;
  unavailableUnits: number;
  physicalOccupancy: number | null;
  grossVacancyLoss: Amounts;
  lostContribution: Amounts;
  /** Annual contribution recovered by reaching `targetOccupancy`, if given and above current. */
  improvementAtTarget: Amounts | null;
}

function amounts(perRatePeriod: number, ratePeriod: RatePeriod): Amounts {
  const perYear = perRatePeriod * PERIODS_PER_YEAR[ratePeriod];
  return { perRatePeriod, perDay: perYear / 365, perMonth: perYear / 12, perYear };
}

export function vacancyCost(input: VacancyCostInput): Result<VacancyCostOutput> {
  const v = new Validator();
  v.nonNegative("totalCapacity", input.totalCapacity);
  v.nonNegative("availableCapacity", input.availableCapacity);
  v.nonNegative("occupiedUnits", input.occupiedUnits);
  v.nonNegative("referenceRate", input.referenceRate);
  if (!(input.ratePeriod in PERIODS_PER_YEAR)) v.fail("ratePeriod", "unknown-period", "Unknown rate period.");
  if (input.avoidableCostPerVacantUnit !== undefined) {
    v.nonNegative("avoidableCostPerVacantUnit", input.avoidableCostPerVacantUnit);
  }
  if (input.targetOccupancy !== undefined) v.between("targetOccupancy", input.targetOccupancy, 0, 1);
  if (v.valid) {
    if (input.availableCapacity > input.totalCapacity) {
      v.fail("availableCapacity", "exceeds-total", "Available capacity cannot exceed total capacity.");
    }
    if (input.occupiedUnits > input.availableCapacity) {
      v.fail("occupiedUnits", "exceeds-available", "Occupied units cannot exceed available capacity.");
    }
  }
  if (!v.valid) return invalid(v.issues);

  const vacantUnits = input.availableCapacity - input.occupiedUnits;
  const avoidable = input.avoidableCostPerVacantUnit ?? 0;
  const contributionPerUnit = input.referenceRate - avoidable;

  let improvementAtTarget: Amounts | null = null;
  if (input.targetOccupancy !== undefined) {
    const targetOccupied = input.targetOccupancy * input.availableCapacity;
    const recovered = Math.max(0, targetOccupied - input.occupiedUnits);
    improvementAtTarget = amounts(recovered * contributionPerUnit, input.ratePeriod);
  }

  return ok(
    {
      vacantUnits,
      unavailableUnits: input.totalCapacity - input.availableCapacity,
      physicalOccupancy: input.availableCapacity === 0 ? null : input.occupiedUnits / input.availableCapacity,
      grossVacancyLoss: amounts(vacantUnits * input.referenceRate, input.ratePeriod),
      lostContribution: amounts(vacantUnits * contributionPerUnit, input.ratePeriod),
      improvementAtTarget,
    },
    "currency",
    {
      assumptions: [
        "Vacancy is a snapshot held constant; daily, monthly and annual figures scale it on 365 days and 12 months.",
        "Gross vacancy loss assumes every vacant unit could be filled at the asking rate. Assess realistic demand before treating it as recoverable profit.",
      ],
      warnings:
        input.availableCapacity === 0
          ? [{ code: "no-available-capacity", message: "There is no available capacity." }]
          : [],
    },
  );
}
