/**
 * Reference test cases from docs/financial-methodology.md §13.
 * Test IDs (B1…, R1…) match the methodology document.
 */

import { describe, expect, it } from "vitest";
import {
  assetValueSimulator,
  costPerOccupancy,
  economicOccupancyDrivers,
  impliedAssetValue,
  incrementalRoo,
  nopat,
  optimalOccupancy,
  physicalOccupancy,
  returnOnOccupancy,
  vacancyCost,
  type RooInput,
} from "@/lib/finance";
import { issues, M, reason, value } from "./helpers";

const cpoZero = { paidMarketing: 0, agencyAndTechnology: 0, salesAndLeasing: 0, otherAttributable: 0 };

describe("§13.1 reference tests from the development brief", () => {
  it("B1: 180 occupied of 200 available is 90% physical occupancy", () => {
    expect(value(physicalOccupancy({ occupiedUnitTime: 180, availableUnitTime: 200 }))).toBeCloseTo(0.9, 12);
  });

  it("B2: $18,000 acquisition cost for 30 new contracts is $600 CPO", () => {
    const out = value(costPerOccupancy({ ...cpoZero, paidMarketing: 18_000, newAgreements: 30, basis: "contract" }));
    expect(value(out.directCpo)).toBe(600);
    expect(value(out.fullyLoadedCpo)).toBe(600);
  });

  it("B3: 20 vacant units at $1,800/month is $36,000 theoretical monthly vacancy loss", () => {
    const out = value(
      vacancyCost({
        totalCapacity: 200,
        availableCapacity: 200,
        occupiedUnits: 180,
        referenceRate: 1_800,
        ratePeriod: "month",
      }),
    );
    expect(out.vacantUnits).toBe(20);
    expect(out.grossVacancyLoss.perMonth).toBe(36_000);
    expect(out.grossVacancyLoss.perYear).toBe(432_000);
  });

  it("B4: $2.4M annual NOI at a 5% cap rate implies $48M asset value", () => {
    expect(value(impliedAssetValue({ annualNoi: 2.4 * M, capRate: 0.05 }))).toBeCloseTo(48 * M, 4);
  });

  it("B4 (homepage simulator): 5,000 units × $40/month at 5% → $2.4M NOI, $48M value", () => {
    const out = value(assetValueSimulator({ units: 5_000, monthlyNoiUpliftPerUnit: 40, capRate: 0.05 }));
    expect(out.annualNoiImprovement).toBe(2.4 * M);
    expect(out.valueIncrease).toBeCloseTo(48 * M, 4);
  });

  it("B5: $500,000 NOPAT on $10M average invested capital is 5% Enterprise ROO", () => {
    const out = value(
      returnOnOccupancy({
        lens: "enterprise",
        nopat: 500_000,
        averageInvestedCapital: 10 * M,
        potentialRevenue: 2 * M,
        occupancyRevenue: 1.8 * M,
      }),
    );
    expect(value(out.roo)).toBeCloseTo(0.05, 12);
  });

  it("B6: zero available capacity gives undefined occupancy with an explanation", () => {
    expect(reason(physicalOccupancy({ occupiedUnitTime: 0, availableUnitTime: 0 })).code).toBe(
      "no-available-capacity",
    );
  });

  it("B7: zero new contracts gives undefined CPO with an explanation", () => {
    const out = value(costPerOccupancy({ ...cpoZero, paidMarketing: 5_000, newAgreements: 0 }));
    expect(reason(out.directCpo).code).toBe("no-new-agreements");
    expect(reason(out.fullyLoadedCpo).code).toBe("no-new-agreements");
  });

  it.each([0, -0.05, 1, Number.NaN])("B8: cap rate %s is a validation error", (capRate) => {
    expect(issues(impliedAssetValue({ annualNoi: 2.4 * M, capRate }))[0]!.field).toBe("capRate");
  });

  const optimalDefaults = {
    unitsPerDay: 100,
    variableCostPerOccupiedUnit: 20,
    fixedAnnualCost: 180_000,
    demand: { anchorPrice: 100, occupancyAtAnchor: 0.95, slope: 0.0065 },
    prices: { min: 60, max: 160, step: 5 },
  };

  it("B9: optimal occupancy best tested price is $135 at 72.25% and $2,852,693.75", () => {
    const out = value(optimalOccupancy(optimalDefaults));
    expect(out.points).toHaveLength(21);
    expect(out.best.price).toBe(135);
    expect(out.best.occupancy).toBeCloseTo(0.7225, 12);
    expect(out.best.profit).toBeCloseTo(2_852_693.75, 6);
  });

  it("B10: optimal occupancy at $100 is 95% occupancy and $2,594,000 profit", () => {
    const at100 = value(optimalOccupancy(optimalDefaults)).points.find((p) => p.price === 100)!;
    expect(at100.occupancy).toBeCloseTo(0.95, 12);
    expect(at100.profit).toBeCloseTo(2_594_000, 6);
  });
});

/** Methodology §8 worked example: 1,000 apartments, $1,800/month asking, $180M cost basis. */
const PR = 1_000 * 12 * 1_800;
const baseline: RooInput = {
  lens: "asset",
  noi: 10.8 * M,
  potentialRevenue: PR,
  occupancyRevenue: 20.3 * M,
  averageInvestedCapital: 180 * M,
};

describe("§13.2 ROO identity reference tests", () => {
  it("R1: baseline factors and Asset ROO", () => {
    expect(PR).toBe(21.6 * M);
    const out = value(returnOnOccupancy(baseline));
    expect(value(out.factors.margin)).toBeCloseTo(0.53202, 5);
    expect(value(out.factors.economicOccupancy)).toBeCloseTo(0.939815, 6);
    expect(value(out.factors.capacityYield)).toBeCloseTo(0.12, 12);
    expect(value(out.factors.ancillaryFactor)).toBe(1);
    expect(value(out.roo)).toBeCloseTo(0.06, 12);
    expect(out.decomposition.available).toBe(true);
  });

  it("R2: scenario A (buy occupancy) lowers ROO to 5.83%", () => {
    const out = value(returnOnOccupancy({ ...baseline, noi: 10.5 * M, occupancyRevenue: 20.6 * M }));
    expect(value(out.roo)).toBeCloseTo(0.058333, 6);
    expect(value(out.factors.economicOccupancy)).toBeCloseTo(0.953704, 6);
    expect(value(out.factors.margin)).toBeCloseTo(0.509709, 6);
  });

  it("R3: scenario B (optimize) raises ROO to 6.56%", () => {
    const out = value(returnOnOccupancy({ ...baseline, noi: 11.8 * M, occupancyRevenue: 21.1 * M }));
    expect(value(out.roo)).toBeCloseTo(0.065556, 6);
  });

  it("R4: scenario C (invest $10M) gives 6.22% ROO and 10.15% incremental ROO", () => {
    const out = value(
      returnOnOccupancy({
        ...baseline,
        noi: 11.815 * M,
        occupancyRevenue: 21.315 * M,
        potentialRevenue: PR * 1.05,
        averageInvestedCapital: 190 * M,
      }),
    );
    expect(value(out.roo)).toBeCloseTo(0.062184, 6);
    expect(value(out.factors.capacityYield)).toBeCloseTo(0.119368, 6);

    const inc = value(
      incrementalRoo({
        baseline: { return: 10.8 * M, investedCapital: 180 * M },
        scenario: { return: 11.815 * M, investedCapital: 190 * M },
      }),
    );
    expect(inc.incrementalRoo).toBeCloseTo(0.1015, 10);
    expect(inc.accretive).toBe(true);
  });

  it("R5: enterprise lens on the baseline gives NOPAT $4.74M and ROO 2.9625%", () => {
    const n = value(nopat({ ebit: (10.8 - 4.0 - 0.8) * M, operatingTaxRate: 0.21 }));
    expect(n).toBeCloseTo(4.74 * M, 4);
    const out = value(
      returnOnOccupancy({
        lens: "enterprise",
        nopat: n,
        potentialRevenue: PR,
        occupancyRevenue: 20.3 * M,
        averageInvestedCapital: 160 * M,
      }),
    );
    expect(value(out.roo)).toBeCloseTo(0.029625, 10);
    expect(value(out.factors.capacityYield)).toBeCloseTo(0.135, 12);
  });

  it("R6: factor product equals ROO across many input sets", () => {
    let seed = 42;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1_000; i++) {
      const occupancyRevenue = rand() * 50 * M + 1;
      const ancillaryRevenue = rand() < 0.5 ? 0 : rand() * 5 * M;
      const input: RooInput = {
        lens: "asset",
        noi: (rand() - 0.2) * 30 * M,
        potentialRevenue: occupancyRevenue / (0.5 + rand() * 0.6),
        occupancyRevenue,
        ancillaryRevenue,
        averageInvestedCapital: rand() * 500 * M + 1,
      };
      const out = value(returnOnOccupancy(input));
      const f = out.factors;
      const product = value(f.margin) * value(f.economicOccupancy) * value(f.ancillaryFactor) * value(f.capacityYield);
      expect(Math.abs(product - value(out.roo))).toBeLessThanOrEqual(Math.abs(value(out.roo)) * 1e-9 + 1e-15);
    }
  });

  it("R7: Physical Occupancy × Rate Realization × Credit Realization = Economic Occupancy", () => {
    // Baseline: 95.5% physically occupied, billed at 99.0% of asking, 99.4% collected.
    const AU = 12_000;
    const OU = AU * 0.955;
    const occupiedPotential = OU * 1_800;
    const billed = occupiedPotential * 0.99;
    const realized = billed * 0.994;
    const d = value(
      economicOccupancyDrivers({
        availableUnitTime: AU,
        occupiedUnitTime: OU,
        occupiedPotentialRevenue: occupiedPotential,
        potentialRevenue: PR,
        billedRevenue: billed,
        realizedRevenue: realized,
      }),
    );
    expect(value(d.physicalOccupancy)).toBeCloseTo(0.955, 12);
    expect(value(d.rateRealization)).toBeCloseTo(0.99, 12);
    expect(value(d.creditRealization)).toBeCloseTo(0.994, 12);
    const product = value(d.physicalOccupancy) * value(d.rateRealization) * value(d.creditRealization);
    expect(product).toBeCloseTo(value(d.economicOccupancy), 12);
    expect(value(d.economicOccupancy)).toBeCloseTo(0.939777, 6);
  });

  it("R8: with ancillary revenue, M × EO_core × (1 + a) × CY = ROO", () => {
    const out = value(returnOnOccupancy({ ...baseline, ancillaryRevenue: 0.7 * M, noi: 11.2 * M }));
    const f = out.factors;
    expect(value(f.ancillaryFactor)).toBeCloseTo(1 + 0.7 / 20.3, 12);
    expect(value(f.economicOccupancy)).toBeCloseTo(20.3 / 21.6, 12);
    expect(value(f.margin)).toBeCloseTo(11.2 / 21.0, 12);
    const product = value(f.margin) * value(f.economicOccupancy) * value(f.ancillaryFactor) * value(f.capacityYield);
    expect(product).toBeCloseTo(value(out.roo), 12);
    expect(value(out.roo)).toBeCloseTo(11.2 / 180, 12);
  });

  it("R9: zero invested capital makes ROO not meaningful and shows return on revenue potential", () => {
    const out = value(returnOnOccupancy({ ...baseline, averageInvestedCapital: 0 }));
    expect(reason(out.roo).code).toBe("capital-not-positive");
    expect(reason(out.factors.capacityYield).code).toBe("capital-not-positive");
    expect(out.decomposition.available).toBe(false);
    expect(value(out.returnOnRevenuePotential)).toBeCloseTo(10.8 / 21.6, 12);
  });

  it("R10: negative invested capital makes ROO not meaningful", () => {
    const out = value(returnOnOccupancy({ ...baseline, averageInvestedCapital: -5 * M }));
    expect(reason(out.roo).code).toBe("capital-not-positive");
  });

  it("R11: capacity yield above 100% returns ROO with a capital-light warning", () => {
    const res = returnOnOccupancy({ ...baseline, averageInvestedCapital: 15 * M });
    const out = value(res);
    expect(value(out.roo)).toBeCloseTo(10.8 / 15, 12);
    expect(value(out.factors.capacityYield)).toBeGreaterThan(1);
    expect(res.status === "ok" && res.warnings.map((w) => w.code)).toContain("capital-light");
    expect(out.roo.warnings.map((w) => w.code)).toContain("capital-light");
  });

  it("R12: occupied capacity above available capacity is a validation error", () => {
    expect(issues(physicalOccupancy({ occupiedUnitTime: 201, availableUnitTime: 200 }))[0]!.code).toBe(
      "exceeds-available",
    );
  });

  it("R13: negative return gives negative ROO, not an error", () => {
    const out = value(returnOnOccupancy({ ...baseline, noi: -1.8 * M }));
    expect(value(out.roo)).toBeCloseTo(-0.01, 12);
    expect(value(out.factors.margin)).toBeLessThan(0);
    expect(out.decomposition.available).toBe(true);
  });

  it("R14: mixing an Asset numerator with an Enterprise input is rejected", () => {
    const mixed = { ...baseline, lens: "enterprise", nopat: 5 * M } as unknown as RooInput;
    expect(issues(returnOnOccupancy(mixed)).map((i) => i.code)).toContain("lens-mismatch");
    const missing = { ...baseline, lens: "enterprise", noi: undefined } as unknown as RooInput;
    expect(issues(returnOnOccupancy(missing)).length).toBeGreaterThan(0);
  });

  it("R15: a 90-day period is annualized by 365/90 with a seasonality warning", () => {
    const q = 90 / 365;
    const res = returnOnOccupancy({
      ...baseline,
      noi: 10.8 * M * q,
      potentialRevenue: PR * q,
      occupancyRevenue: 20.3 * M * q,
      period: { start: "2025-01-01", end: "2025-04-01" },
    });
    const out = value(res);
    expect(out.annual.factor).toBeCloseTo(365 / 90, 12);
    expect(value(out.roo)).toBeCloseTo(0.06, 12);
    expect(res.status === "ok" && res.warnings.map((w) => w.code)).toContain("annualized-period");
  });

  it("R16: at market value (NOI / 5%), Asset ROO equals the 5% cap rate", () => {
    const marketValue = value(impliedAssetValue({ annualNoi: 10.8 * M, capRate: 0.05 }));
    const out = value(returnOnOccupancy({ ...baseline, averageInvestedCapital: marketValue }));
    expect(value(out.roo)).toBeCloseTo(0.05, 12);
  });
});
