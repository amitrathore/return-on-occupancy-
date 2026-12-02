import { describe, expect, it } from "vitest";
import { capitalProductivity, retentionLifetimeValue } from "@/lib/finance";
import { issues, reason, value } from "./helpers";

describe("retention and lifetime value", () => {
  const base = {
    monthlyRevenue: 1_800,
    contributionMargin: 0.6,
    expectedDurationMonths: 18,
    acquisitionCost: 1_250,
    turnoverCost: 1_500,
    vacancyBetweenOccupantsMonths: 1,
  };

  it("computes contribution, lifetime value and replacement cost", () => {
    const out = value(retentionLifetimeValue(base));
    expect(out.monthlyContribution).toBe(1_080);
    expect(out.lifetimeContribution).toBe(19_440);
    expect(out.netLifetimeValue).toBe(18_190);
    expect(out.replacementCost).toBe(1_250 + 1_500 + 1_080);
    expect(out.turnoversPerUnitPerYear).toBeCloseTo(12 / 19, 12);
    expect(out.annualReplacementCostPerUnit).toBeCloseTo((12 / 19) * 3_830, 9);
    expect(value(out.lifetimeToAcquisition)).toBeCloseTo(19_440 / 1_250, 12);
  });

  it("values improved retention across a portfolio", () => {
    const out = value(retentionLifetimeValue({ ...base, improvedDurationMonths: 24, units: 200 }));
    const saving = (12 / 19 - 12 / 25) * 3_830;
    expect(out.improvement!.annualSavingPerUnit).toBeCloseTo(saving, 9);
    expect(out.improvement!.annualSavingPortfolio).toBeCloseTo(saving * 200, 6);
    expect(out.sensitivity).toHaveLength(5);
    expect(out.sensitivity[2]!.durationMonths).toBe(18);
  });

  it("handles zero acquisition cost and rejects zero duration", () => {
    expect(reason(value(retentionLifetimeValue({ ...base, acquisitionCost: 0 })).lifetimeToAcquisition).code).toBe(
      "no-acquisition-cost",
    );
    expect(issues(retentionLifetimeValue({ ...base, expectedDurationMonths: 0 }))[0]!.field).toBe("expectedDurationMonths");
  });
});

describe("capital productivity", () => {
  const base = {
    investedCapital: 60_000_000,
    units: 240,
    utilization: 0.95,
    annualRevenuePerOccupiedUnit: 24_000,
    operatingExpenses: 2_400_000,
    maintenanceCapital: 120_000,
  };

  it("computes per-dollar and per-unit measures", () => {
    const out = value(capitalProductivity(base));
    expect(out.annualRevenue).toBeCloseTo(5_472_000, 6);
    expect(out.profitAfterReserves).toBeCloseTo(2_952_000, 6);
    expect(value(out.revenuePerDollar)).toBeCloseTo(0.0912, 12);
    expect(value(out.profitPerDollar)).toBeCloseTo(0.0492, 12);
    expect(value(out.capitalPerAvailableUnit)).toBe(250_000);
    expect(value(out.capitalPerOccupiedUnit)).toBeCloseTo(60_000_000 / 228, 6);
    expect(value(out.illustrativeRoic)).toBeCloseTo(0.0492, 12);
  });

  it("applies an operating tax rate to the illustrative return", () => {
    const out = value(capitalProductivity({ ...base, operatingTaxRate: 0.21 }));
    expect(value(out.illustrativeRoic)).toBeCloseTo(0.0492 * 0.79, 12);
  });

  it("treats non-positive capital and zero occupancy as undefined", () => {
    const out = value(capitalProductivity({ ...base, investedCapital: 0, utilization: 0 }));
    expect(reason(out.profitPerDollar).code).toBe("capital-not-positive");
    expect(reason(out.capitalPerOccupiedUnit).code).toBe("nothing-occupied");
  });
});
