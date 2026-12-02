/**
 * Financial QA edge cases (brief §39.2) beyond the methodology reference set.
 */

import { describe, expect, it } from "vitest";
import {
  annualization,
  averageInvestedCapital,
  costPerOccupancy,
  economicOccupancyDrivers,
  incrementalRoo,
  netOperatingIncome,
  optimalOccupancy,
  physicalOccupancy,
  potentialRevenue,
  returnOnOccupancy,
  totalCapacityUtilization,
  vacancyCost,
} from "@/lib/finance";
import { issues, M, reason, value } from "./helpers";

describe("occupancy", () => {
  it("full and zero occupancy", () => {
    expect(value(physicalOccupancy({ occupiedUnitTime: 200, availableUnitTime: 200 }))).toBe(1);
    expect(value(physicalOccupancy({ occupiedUnitTime: 0, availableUnitTime: 200 }))).toBe(0);
  });

  it("rejects negative and non-numeric capacity", () => {
    expect(issues(physicalOccupancy({ occupiedUnitTime: -1, availableUnitTime: 200 }))[0]!.code).toBe("negative");
    expect(
      issues(physicalOccupancy({ occupiedUnitTime: "x" as unknown as number, availableUnitTime: 200 }))[0]!.code,
    ).toBe("not-a-number");
    expect(issues(physicalOccupancy({ occupiedUnitTime: Infinity, availableUnitTime: 200 })).length).toBe(1);
  });

  it("total capacity utilization includes unavailable inventory", () => {
    expect(value(totalCapacityUtilization({ occupiedUnitTime: 180, totalUnitTime: 220 }))).toBeCloseTo(180 / 220, 12);
  });

  it("potential revenue sums segments at their own asking rates", () => {
    const out = value(
      potentialRevenue([
        { label: "1-bed", availableUnitTime: 600 * 12, referenceRate: 1_500, occupiedUnitTime: 570 * 12 },
        { label: "2-bed", availableUnitTime: 400 * 12, referenceRate: 2_250, occupiedUnitTime: 380 * 12 },
      ]),
    );
    expect(out.potentialRevenue).toBe(600 * 12 * 1_500 + 400 * 12 * 2_250);
    expect(out.occupiedPotentialRevenue).toBe(570 * 12 * 1_500 + 380 * 12 * 2_250);
    expect(out.availableUnitTime).toBe(12_000);
  });

  it("potential revenue rejects empty input and over-occupied segments", () => {
    expect(issues(potentialRevenue([]))[0]!.code).toBe("empty");
    expect(
      issues(potentialRevenue([{ availableUnitTime: 10, referenceRate: 1, occupiedUnitTime: 11 }]))[0]!.code,
    ).toBe("exceeds-available");
  });

  it("rate realization above 100% is valid with a pricing-power note", () => {
    const d = value(
      economicOccupancyDrivers({
        availableUnitTime: 100,
        occupiedUnitTime: 90,
        occupiedPotentialRevenue: 9_000,
        potentialRevenue: 10_000,
        billedRevenue: 9_450,
        realizedRevenue: 9_400,
      }),
    );
    expect(value(d.rateRealization)).toBeCloseTo(1.05, 12);
    expect(d.rateRealization.warnings[0]!.code).toBe("above-reference-rate");
  });

  it("realized revenue above billed revenue is invalid", () => {
    const r = economicOccupancyDrivers({
      availableUnitTime: 100,
      occupiedUnitTime: 90,
      occupiedPotentialRevenue: 9_000,
      potentialRevenue: 10_000,
      billedRevenue: 9_000,
      realizedRevenue: 9_100,
    });
    expect(issues(r)[0]!.code).toBe("exceeds-billed");
  });

  it("nothing occupied leaves rate realization undefined", () => {
    const d = value(
      economicOccupancyDrivers({
        availableUnitTime: 100,
        occupiedUnitTime: 0,
        occupiedPotentialRevenue: 0,
        potentialRevenue: 10_000,
        billedRevenue: 0,
        realizedRevenue: 0,
      }),
    );
    expect(value(d.economicOccupancy)).toBe(0);
    expect(reason(d.rateRealization).code).toBe("nothing-occupied");
    expect(reason(d.creditRealization).code).toBe("nothing-billed");
  });
});

describe("ROO edge cases", () => {
  const base = {
    lens: "asset" as const,
    noi: 10.8 * M,
    potentialRevenue: 21.6 * M,
    occupancyRevenue: 20.3 * M,
    averageInvestedCapital: 180 * M,
  };

  it("zero realized revenue: ROO computed, decomposition unavailable", () => {
    const out = value(returnOnOccupancy({ ...base, noi: -2 * M, occupancyRevenue: 0 }));
    expect(value(out.roo)).toBeCloseTo(-2 / 180, 12);
    expect(reason(out.factors.margin).code).toBe("no-realized-revenue");
    expect(out.decomposition.available).toBe(false);
  });

  it("zero potential revenue: Economic Occupancy undefined", () => {
    const out = value(returnOnOccupancy({ ...base, potentialRevenue: 0, occupancyRevenue: 0, noi: 0 }));
    expect(reason(out.factors.economicOccupancy).code).toBe("no-potential-revenue");
    expect(value(out.roo)).toBe(0);
  });

  it("Economic Occupancy above 100% is valid with a note", () => {
    const out = value(returnOnOccupancy({ ...base, occupancyRevenue: 22 * M }));
    expect(value(out.factors.economicOccupancy)).toBeGreaterThan(1);
    expect(out.factors.economicOccupancy.warnings[0]!.code).toBe("above-reference-rate");
  });

  it("ancillary revenue with zero occupancy revenue leaves the ancillary factor undefined", () => {
    const out = value(returnOnOccupancy({ ...base, occupancyRevenue: 0, ancillaryRevenue: 1 * M }));
    expect(reason(out.factors.ancillaryFactor).code).toBe("no-occupancy-revenue");
  });

  it("full-year period needs no annualization; leap years use 366 days", () => {
    expect(annualization({ start: "2025-01-01", end: "2026-01-01" })).toMatchObject({ factor: 1, isFullYear: true });
    expect(annualization({ start: "2024-01-01", end: "2025-01-01" })).toMatchObject({
      days: 366,
      factor: 1,
      isFullYear: true,
    });
    const q1Leap = annualization({ start: "2024-01-01", end: "2024-04-01" });
    expect(q1Leap.days).toBe(91);
    expect(q1Leap.factor).toBeCloseTo(366 / 91, 12);
  });

  it("rejects an invalid period", () => {
    expect(
      issues(returnOnOccupancy({ ...base, period: { start: "2025-04-01", end: "2025-01-01" } }))[0]!.code,
    ).toBe("invalid-period");
    expect(
      issues(returnOnOccupancy({ ...base, period: { start: "2025-02-30", end: "2025-04-01" } }))[0]!.code,
    ).toBe("invalid-period");
  });

  it("rejects negative revenue", () => {
    expect(issues(returnOnOccupancy({ ...base, occupancyRevenue: -1 }))[0]!.field).toBe("occupancyRevenue");
  });
});

describe("NOI and capital", () => {
  it("imputes a market management fee for self-managed assets (O9)", () => {
    const out = value(
      netOperatingIncome({
        occupancyRevenue: 20 * M,
        ancillaryRevenue: 1 * M,
        operatingExpenses: 9 * M,
        management: { type: "self-managed", marketFeeRate: 0.03 },
      }),
    );
    expect(out.imputedManagementFee).toBeCloseTo(0.63 * M, 6);
    expect(out.noi).toBeCloseTo(11.37 * M, 6);
  });

  it("third-party managed assets use operating expenses as given", () => {
    const out = value(
      netOperatingIncome({ occupancyRevenue: 20 * M, operatingExpenses: 9 * M, management: { type: "third-party" } }),
    );
    expect(out.noi).toBe(11 * M);
  });

  it("simple average capital, with a warning on large changes", () => {
    const r = averageInvestedCapital({ begin: 180 * M, end: 200 * M });
    expect(value(r)).toBe(190 * M);
    expect(r.status === "ok" && r.warnings[0]!.code).toBe("large-capital-change");
  });

  it("time-weighted average capital for a mid-year capital event", () => {
    const r = averageInvestedCapital({ begin: 180 * M, periodDays: 365, events: [{ dayOffset: 273, amount: 20 * M }] });
    expect(value(r)).toBeCloseTo(180 * M + 20 * M * (92 / 365), 4);
  });

  it("rejects an event outside the period", () => {
    expect(
      issues(averageInvestedCapital({ begin: 1, periodDays: 365, events: [{ dayOffset: 400, amount: 1 }] }))[0]!.code,
    ).toBe("out-of-range");
  });

  it("incremental ROO is undefined with no capital change", () => {
    expect(
      reason(
        incrementalRoo({
          baseline: { return: 10 * M, investedCapital: 180 * M },
          scenario: { return: 11 * M, investedCapital: 180 * M },
        }),
      ).code,
    ).toBe("no-capital-change");
  });
});

describe("calculators", () => {
  it("CPO distinguishes direct and fully loaded cost, and computes payback", () => {
    const out = value(
      costPerOccupancy({
        paidMarketing: 12_000,
        agencyAndTechnology: 3_000,
        salesAndLeasing: 9_000,
        otherAttributable: 1_000,
        newAgreements: 25,
        averageDurationMonths: 18,
        averageMonthlyContribution: 500,
      }),
    );
    expect(value(out.directCpo)).toBe(600);
    expect(value(out.fullyLoadedCpo)).toBe(1_000);
    expect(value(out.paybackMonths!)).toBe(2);
    expect(out.lifetimeContribution).toBe(9_000);
    expect(value(out.lifetimeToAcquisitionRatio!)).toBe(9);
  });

  it("CPO with non-positive contribution never pays back", () => {
    const out = value(
      costPerOccupancy({ ...{ agencyAndTechnology: 0, salesAndLeasing: 0, otherAttributable: 0 }, paidMarketing: 100, newAgreements: 1, averageMonthlyContribution: 0 }),
    );
    expect(reason(out.paybackMonths!).code).toBe("no-positive-contribution");
  });

  it("CPO rejects fractional agreements", () => {
    expect(
      issues(costPerOccupancy({ paidMarketing: 1, agencyAndTechnology: 0, salesAndLeasing: 0, otherAttributable: 0, newAgreements: 2.5 }))[0]!.code,
    ).toBe("not-integer");
  });

  it("vacancy cost subtracts avoidable cost and converts periods on the calendar", () => {
    const out = value(
      vacancyCost({
        totalCapacity: 210,
        availableCapacity: 200,
        occupiedUnits: 180,
        referenceRate: 1_800,
        ratePeriod: "month",
        avoidableCostPerVacantUnit: 150,
        targetOccupancy: 0.95,
      }),
    );
    expect(out.unavailableUnits).toBe(10);
    expect(out.lostContribution.perMonth).toBe(20 * 1_650);
    expect(out.lostContribution.perDay).toBeCloseTo((20 * 1_650 * 12) / 365, 9);
    expect(out.improvementAtTarget!.perMonth).toBeCloseTo(10 * 1_650, 9);
  });

  it("vacancy cost rejects occupied above available, and available above total", () => {
    expect(
      issues(vacancyCost({ totalCapacity: 200, availableCapacity: 200, occupiedUnits: 201, referenceRate: 1, ratePeriod: "month" }))[0]!.code,
    ).toBe("exceeds-available");
    expect(
      issues(vacancyCost({ totalCapacity: 100, availableCapacity: 200, occupiedUnits: 50, referenceRate: 1, ratePeriod: "month" }))[0]!.code,
    ).toBe("exceeds-total");
  });

  it("optimal occupancy flags prices where demand exceeds capacity", () => {
    const out = value(
      optimalOccupancy({
        unitsPerDay: 100,
        variableCostPerOccupiedUnit: 20,
        fixedAnnualCost: 180_000,
        demand: { anchorPrice: 100, occupancyAtAnchor: 0.95, slope: 0.0065 },
        prices: { min: 60, max: 160, step: 5 },
      }),
    );
    expect(out.points.find((p) => p.price === 60)!.demandExceedsCapacity).toBe(true);
    expect(out.points.find((p) => p.price === 60)!.occupancy).toBe(1);
    expect(out.points.find((p) => p.price === 95)!.demandExceedsCapacity).toBe(false);
    for (const p of out.points) expect(p.contribution).toBeCloseTo(p.revenue - p.variableCost, 6);
  });

  it("optimal occupancy rejects a reversed or excessive price range", () => {
    const base = {
      unitsPerDay: 1,
      variableCostPerOccupiedUnit: 0,
      fixedAnnualCost: 0,
      demand: { anchorPrice: 100, occupancyAtAnchor: 0.9, slope: 0.01 },
    };
    expect(issues(optimalOccupancy({ ...base, prices: { min: 100, max: 50, step: 5 } }))[0]!.code).toBe("below-min");
    expect(issues(optimalOccupancy({ ...base, prices: { min: 0, max: 100_000, step: 1 } }))[0]!.code).toBe(
      "too-many-points",
    );
  });
});
