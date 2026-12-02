/**
 * Integrated simulator (methodology §14). Reference cases S1–S10.
 */
import { describe, expect, it } from "vitest";
import { NO_LEVERS, simulateAsset, simulateScenario, type SimulatorInput } from "@/lib/finance";
import { SIMULATOR_PRESETS } from "@/data/simulator-presets";
import { issues, value } from "./helpers";

/** S1: a hand-computable asset with no turnover, losses or variable cost. */
const SIMPLE: SimulatorInput = {
  units: 100,
  askingRate: 1000,
  otherVacancy: 0,
  moveOutsPerYear: 0,
  daysToReoccupy: 0,
  rateRealization: 1,
  creditLoss: 0,
  ancillaryPerOccupiedUnit: 0,
  fixedOperatingExpenses: 300_000,
  variableCostPerOccupiedUnit: 0,
  costPerTurn: 0,
  managementFeeRate: 0,
  recurringCapexPerUnit: 0,
  grossCapital: 10_000_000,
  projectInvestment: 0,
  loanToCost: 0.5,
  interestRate: 0.05,
  depreciableShare: 1,
  usefulLifeYears: 50,
  taxRate: 0.2,
  capRate: 0.05,
};

const multifamily = SIMULATOR_PRESETS.find((p) => p.id === "multifamily")!.input;

describe("integrated simulator", () => {
  it("S1: hand-computed income statement, ROO and value", () => {
    const o = value(simulateAsset(SIMPLE));
    expect(o.income.potentialRevenue).toBe(1_200_000);
    expect(o.income.noi).toBe(900_000);
    expect(o.roo.roo.value).toBeCloseTo(0.09, 12);
    expect(o.income.depreciation).toBe(200_000);
    expect(o.income.interest).toBe(250_000);
    expect(o.income.incomeTax).toBeCloseTo(90_000, 6);
    expect(o.income.netIncome).toBeCloseTo(360_000, 6);
    expect(o.valuation.assetValue).toBeCloseTo(18_000_000, 4);
    expect(o.valuation.equityValue).toBeCloseTo(13_000_000, 4);
  });

  it("S2: physical occupancy from other vacancy, move-outs and days to re-occupy", () => {
    const o = value(simulateAsset(multifamily));
    expect(o.drivers.physicalOccupancy).toBeCloseTo(0.98 / (1 + (0.45 * 30) / 365), 12);
  });

  it("S3: ROO equals the factor product and EO equals PO × rate × credit realization, for every preset", () => {
    for (const p of SIMULATOR_PRESETS) {
      const o = value(simulateAsset(p.input));
      const f = o.roo.factors;
      const product = f.margin.value! * f.economicOccupancy.value! * f.ancillaryFactor.value! * f.capacityYield.value!;
      expect(product).toBeCloseTo(o.roo.roo.value!, 12);
      const d = o.drivers;
      expect(d.physicalOccupancy * d.rateRealization * d.creditRealization).toBeCloseTo(f.economicOccupancy.value!, 12);
    }
  });

  it("S4: the balance sheet balances and cash ties to the cash flow statement, for every preset", () => {
    for (const p of SIMULATOR_PRESETS) {
      for (const project of [0, 2_000_000]) {
        const o = value(simulateAsset({ ...p.input, projectInvestment: project }));
        const bs = o.balanceSheet;
        expect(bs.totalAssets).toBeCloseTo(bs.totalLiabilitiesAndEquity, 4);
        expect(bs.cash).toBeCloseTo(o.cashFlow.netCashFlow, 6);
        expect(bs.retainedEarnings).toBeCloseTo(o.income.netIncome, 6);
      }
    }
  });

  it("S5: revenue losses reconcile potential revenue to occupancy revenue", () => {
    const i = value(simulateAsset(multifamily)).income;
    expect(i.potentialRevenue - i.vacancyLoss - i.concessionLoss - i.creditLoss).toBeCloseTo(i.occupancyRevenue, 6);
  });

  it("S6: no levers reproduces the baseline with an empty bridge", () => {
    const o = value(simulateScenario(multifamily, NO_LEVERS));
    expect(o.scenario.income.noi).toBe(o.baseline.income.noi);
    expect(o.bridge).toHaveLength(0);
    expect(o.incremental).toBeNull();
    for (const a of o.attribution!) expect(a.contribution).toBe(0);
  });

  it("S7: the NOI bridge sums to the total NOI change and attribution sums to the ROO change", () => {
    const o = value(
      simulateScenario(multifamily, {
        askingRateChange: 0.03,
        moveOutsChange: -0.2,
        daysToReoccupyChange: -10,
        creditLossChange: -0.005,
        fixedOpexChange: -0.05,
      }),
    );
    const totalNoi = o.scenario.income.noi - o.baseline.income.noi;
    expect(o.bridge.reduce((s, b) => s + b.noiChange, 0)).toBeCloseTo(totalNoi, 6);
    const totalRoo = o.scenario.roo.roo.value! - o.baseline.roo.roo.value!;
    expect(o.attribution!.reduce((s, a) => s + a.contribution, 0)).toBeCloseTo(totalRoo, 12);
    expect(o.bridge.map((b) => b.lever)).toEqual([
      "askingRateChange",
      "moveOutsChange",
      "daysToReoccupyChange",
      "creditLossChange",
      "fixedOpexChange",
    ]);
  });

  it("S8: better retention raises occupancy and lowers turnover cost", () => {
    const o = value(simulateScenario(multifamily, { moveOutsChange: -0.2 }));
    expect(o.scenario.drivers.physicalOccupancy).toBeGreaterThan(o.baseline.drivers.physicalOccupancy);
    expect(o.scenario.income.turnoverCosts).toBeLessThan(o.baseline.income.turnoverCosts);
    expect(o.scenario.roo.factors.capacityYield.value).toBe(o.baseline.roo.factors.capacityYield.value);
  });

  it("S9: a project investment lowers Capacity Yield and reports incremental ROO", () => {
    const o = value(simulateScenario(multifamily, { projectInvestment: 1_500_000, ancillaryChange: 0.5 }));
    expect(o.scenario.roo.factors.capacityYield.value!).toBeLessThan(o.baseline.roo.factors.capacityYield.value!);
    const inc = o.incremental!;
    expect(inc.deltaCapital).toBeCloseTo(1_500_000, 6);
    expect(inc.incrementalRoo).toBeCloseTo((o.scenario.income.noi - o.baseline.income.noi) / 1_500_000, 12);
  });

  it("S10: out-of-range baseline and scenario inputs are invalid, not clamped", () => {
    expect(issues(simulateAsset({ ...SIMPLE, otherVacancy: 1.2 }))[0]!.field).toBe("otherVacancy");
    expect(issues(simulateAsset({ ...SIMPLE, capRate: 0 }))[0]!.field).toBe("capRate");
    expect(issues(simulateScenario(SIMPLE, { creditLossChange: -0.01 }))[0]!.field).toBe("scenario.creditLoss");
  });

  it("S11: non-positive NOI has no cap-rate value", () => {
    const o = value(simulateAsset({ ...SIMPLE, fixedOperatingExpenses: 1_500_000 }));
    expect(o.valuation.assetValue).toBeNull();
    expect(o.roo.roo.value!).toBeLessThan(0);
  });
});
