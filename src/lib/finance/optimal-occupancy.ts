/**
 * Optimal occupancy simulator (brief §13.4).
 *
 * Educational model with a hypothetical linear price-demand curve. The best
 * point is the best of the tested prices, not a market recommendation.
 */

import { invalid, ok, type Result } from "./result";
import { Validator } from "./validation";

export interface LinearDemand {
  /** Price at which `occupancyAtAnchor` is observed. */
  anchorPrice: number;
  /** Occupancy (0..1, before clamping) at the anchor price. */
  occupancyAtAnchor: number;
  /** Occupancy lost per currency unit of price increase. */
  slope: number;
}

export interface OptimalOccupancyInput {
  unitsPerDay: number;
  variableCostPerOccupiedUnit: number;
  fixedAnnualCost: number;
  demand: LinearDemand;
  prices: { min: number; max: number; step: number };
  /** Days per year. Defaults to 365. */
  days?: number;
}

export interface PricePoint {
  price: number;
  /** Clamped to [0, 1]. */
  occupancy: number;
  /** True when modelled demand exceeds capacity at this price (unclamped occupancy > 1). */
  demandExceedsCapacity: boolean;
  revenue: number;
  variableCost: number;
  contribution: number;
  profit: number;
}

export interface OptimalOccupancyOutput {
  points: PricePoint[];
  best: PricePoint;
}

export const MAX_PRICE_POINTS = 10_000;

export function demandOccupancy(demand: LinearDemand, price: number): number {
  return demand.occupancyAtAnchor - demand.slope * (price - demand.anchorPrice);
}

export function optimalOccupancy(input: OptimalOccupancyInput): Result<OptimalOccupancyOutput> {
  const v = new Validator();
  v.nonNegative("unitsPerDay", input.unitsPerDay);
  v.nonNegative("variableCostPerOccupiedUnit", input.variableCostPerOccupiedUnit);
  v.nonNegative("fixedAnnualCost", input.fixedAnnualCost);
  v.nonNegative("demand.anchorPrice", input.demand.anchorPrice);
  v.between("demand.occupancyAtAnchor", input.demand.occupancyAtAnchor, 0, 1);
  v.nonNegative("demand.slope", input.demand.slope);
  v.nonNegative("prices.min", input.prices.min);
  v.positive("prices.step", input.prices.step);
  if (v.finite("prices.max", input.prices.max) && input.prices.max < input.prices.min) {
    v.fail("prices.max", "below-min", "Maximum price must be at least the minimum price.");
  }
  if (input.days !== undefined) v.positive("days", input.days);
  if (v.valid) {
    const count = Math.floor((input.prices.max - input.prices.min) / input.prices.step + 1e-9) + 1;
    if (count > MAX_PRICE_POINTS) {
      v.fail("prices.step", "too-many-points", `Price range produces more than ${MAX_PRICE_POINTS} points.`);
    }
  }
  if (!v.valid) return invalid(v.issues);

  const days = input.days ?? 365;
  const count = Math.floor((input.prices.max - input.prices.min) / input.prices.step + 1e-9) + 1;
  const points: PricePoint[] = [];
  for (let i = 0; i < count; i++) {
    // Compute each price from the index to avoid accumulating floating-point error.
    const price = Math.round((input.prices.min + i * input.prices.step) * 1e9) / 1e9;
    const raw = demandOccupancy(input.demand, price);
    const occupancy = Math.min(1, Math.max(0, raw));
    const occupiedUnitDays = input.unitsPerDay * days * occupancy;
    const revenue = price * occupiedUnitDays;
    const variableCost = input.variableCostPerOccupiedUnit * occupiedUnitDays;
    const contribution = revenue - variableCost;
    points.push({
      price,
      occupancy,
      demandExceedsCapacity: raw > 1,
      revenue,
      variableCost,
      contribution,
      profit: contribution - input.fixedAnnualCost,
    });
  }
  const best = points.reduce((a, b) => (b.profit > a.profit ? b : a));

  return ok({ points, best }, "currency/year", {
    assumptions: [
      "Hypothetical linear price-demand relationship, not observed customer demand.",
      `Occupancy at a price = clamp(${input.demand.occupancyAtAnchor} − ${input.demand.slope} × (price − ${input.demand.anchorPrice}), 0, 1).`,
      `Annual profit = (price − variable cost) × ${days} days × units × occupancy − fixed costs.`,
      "The best point is the best of the tested prices, not a market recommendation.",
    ],
  });
}
