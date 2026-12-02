/**
 * Capacity, occupancy and potential-revenue measures (methodology §3.1, §4.2, §6 D1/D5).
 * All capacity is in unit-time over the same period.
 */

import { invalid, ok, safeDivide, type Result, type ValidResult } from "./result";
import { Validator } from "./validation";

const NO_AVAILABLE_CAPACITY = {
  code: "no-available-capacity",
  message: "There is no available capacity in this period, so occupancy is undefined.",
};

export interface PhysicalOccupancyInput {
  occupiedUnitTime: number;
  availableUnitTime: number;
}

/** Physical Occupancy = occupied unit-time / available unit-time. */
export function physicalOccupancy(input: PhysicalOccupancyInput): Result {
  const v = new Validator();
  v.nonNegative("occupiedUnitTime", input.occupiedUnitTime);
  v.nonNegative("availableUnitTime", input.availableUnitTime);
  if (v.valid && input.occupiedUnitTime > input.availableUnitTime) {
    v.fail(
      "occupiedUnitTime",
      "exceeds-available",
      "Occupied capacity cannot exceed available capacity.",
    );
  }
  if (!v.valid) return invalid(v.issues);
  return safeDivide(input.occupiedUnitTime, input.availableUnitTime, "ratio", NO_AVAILABLE_CAPACITY);
}

export interface TotalCapacityUtilizationInput {
  occupiedUnitTime: number;
  totalUnitTime: number;
}

/** Total Capacity Utilization = occupied unit-time / total controlled unit-time. */
export function totalCapacityUtilization(input: TotalCapacityUtilizationInput): Result {
  const v = new Validator();
  v.nonNegative("occupiedUnitTime", input.occupiedUnitTime);
  v.nonNegative("totalUnitTime", input.totalUnitTime);
  if (v.valid && input.occupiedUnitTime > input.totalUnitTime) {
    v.fail("occupiedUnitTime", "exceeds-total", "Occupied capacity cannot exceed total capacity.");
  }
  if (!v.valid) return invalid(v.issues);
  return safeDivide(input.occupiedUnitTime, input.totalUnitTime, "ratio", {
    code: "no-capacity",
    message: "There is no controlled capacity in this period.",
  });
}

export interface CapacitySegment {
  /** Label for the unit type, e.g. "1-bed" or "10x10". */
  label?: string;
  availableUnitTime: number;
  /** Own asking rate per unit-time (D1). */
  referenceRate: number;
  occupiedUnitTime?: number;
}

export interface PotentialRevenue {
  /** PR = Σ available unit-time × reference rate. */
  potentialRevenue: number;
  /** Σ occupied unit-time × reference rate: the rate-realization denominator. */
  occupiedPotentialRevenue: number;
  availableUnitTime: number;
  occupiedUnitTime: number;
}

/**
 * Potential Revenue across unit types / sub-periods (D1):
 * PR = Σ AU(u,t) × r(u,t).
 */
export function potentialRevenue(segments: CapacitySegment[]): Result<PotentialRevenue> {
  const v = new Validator();
  if (segments.length === 0) v.fail("segments", "empty", "At least one capacity segment is required.");
  segments.forEach((s, i) => {
    const okAU = v.nonNegative(`segments.${i}.availableUnitTime`, s.availableUnitTime);
    v.nonNegative(`segments.${i}.referenceRate`, s.referenceRate);
    if (s.occupiedUnitTime !== undefined) {
      if (v.nonNegative(`segments.${i}.occupiedUnitTime`, s.occupiedUnitTime) && okAU) {
        if (s.occupiedUnitTime > s.availableUnitTime) {
          v.fail(
            `segments.${i}.occupiedUnitTime`,
            "exceeds-available",
            "Occupied capacity cannot exceed available capacity.",
          );
        }
      }
    }
  });
  if (!v.valid) return invalid(v.issues);

  const totals = segments.reduce<PotentialRevenue>(
    (acc, s) => ({
      potentialRevenue: acc.potentialRevenue + s.availableUnitTime * s.referenceRate,
      occupiedPotentialRevenue: acc.occupiedPotentialRevenue + (s.occupiedUnitTime ?? 0) * s.referenceRate,
      availableUnitTime: acc.availableUnitTime + s.availableUnitTime,
      occupiedUnitTime: acc.occupiedUnitTime + (s.occupiedUnitTime ?? 0),
    }),
    { potentialRevenue: 0, occupiedPotentialRevenue: 0, availableUnitTime: 0, occupiedUnitTime: 0 },
  );
  return ok(totals, "currency", {
    assumptions: ["Potential revenue priced at the business's own asking rate (methodology D1)."],
  });
}

export interface EconomicOccupancyDriversInput {
  availableUnitTime: number;
  occupiedUnitTime: number;
  /** Σ occupied unit-time × reference rate. */
  occupiedPotentialRevenue: number;
  /** PR: Σ available unit-time × reference rate. */
  potentialRevenue: number;
  /** Billed occupancy revenue after discounts and concessions. */
  billedRevenue: number;
  /** Realized occupancy revenue: billed revenue net of credit loss. */
  realizedRevenue: number;
}

export interface EconomicOccupancyDrivers {
  economicOccupancy: ValidResult;
  physicalOccupancy: ValidResult;
  rateRealization: ValidResult;
  creditRealization: ValidResult;
}

/**
 * Extended Economic Occupancy (methodology §4.2):
 * EO = Physical Occupancy × Rate Realization × Credit Realization.
 */
export function economicOccupancyDrivers(
  input: EconomicOccupancyDriversInput,
): Result<EconomicOccupancyDrivers> {
  const v = new Validator();
  for (const key of [
    "availableUnitTime",
    "occupiedUnitTime",
    "occupiedPotentialRevenue",
    "potentialRevenue",
    "billedRevenue",
    "realizedRevenue",
  ] as const) {
    v.nonNegative(key, input[key]);
  }
  if (v.valid && input.occupiedUnitTime > input.availableUnitTime) {
    v.fail("occupiedUnitTime", "exceeds-available", "Occupied capacity cannot exceed available capacity.");
  }
  if (v.valid && input.realizedRevenue > input.billedRevenue) {
    v.fail(
      "realizedRevenue",
      "exceeds-billed",
      "Realized revenue cannot exceed billed revenue; credit loss cannot be negative.",
    );
  }
  if (!v.valid) return invalid(v.issues);

  const eo = safeDivide(input.realizedRevenue, input.potentialRevenue, "ratio", {
    code: "no-potential-revenue",
    message: "Potential revenue is zero, so Economic Occupancy is undefined.",
  });
  const po = safeDivide(input.occupiedUnitTime, input.availableUnitTime, "ratio", NO_AVAILABLE_CAPACITY);
  const rz = safeDivide(input.billedRevenue, input.occupiedPotentialRevenue, "ratio", {
    code: "nothing-occupied",
    message: "No capacity was occupied, so Rate Realization is undefined.",
  });
  if (rz.status === "ok" && rz.value > 1) {
    rz.warnings.push({
      code: "above-reference-rate",
      message: "Achieved rates are above the asking rate on average. This is valid and indicates pricing power.",
    });
  }
  const cr = safeDivide(input.realizedRevenue, input.billedRevenue, "ratio", {
    code: "nothing-billed",
    message: "Nothing was billed, so Credit Realization is undefined.",
  });

  return ok(
    { economicOccupancy: eo, physicalOccupancy: po, rateRealization: rz, creditRealization: cr },
    "ratio",
  );
}
