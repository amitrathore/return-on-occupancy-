/**
 * Integrated ROO simulator (methodology §14).
 *
 * One stabilized asset, modelled for one year, from operating drivers through
 * the income statement, cash flow and balance sheet to Return on Occupancy
 * and asset value. A scenario applies levers to a baseline; both are computed
 * by the same function, so every difference is explained by the levers.
 *
 * Physical occupancy is derived from vacancy that is not caused by turnover
 * and from the time each move-out leaves a unit empty (§14.2):
 *
 *   PO = (1 − other vacancy) / (1 + move-outs per occupied unit-year × days to re-occupy / 365)
 */

import { returnOnOccupancy, incrementalRoo, type RooOutput, type IncrementalRooOutput } from "./roo";
import { invalid, ok, type Notice, type Result } from "./result";
import { Validator } from "./validation";

export interface SimulatorInput {
  /** Available units (rooms, beds, storage units, square feet, kW, desks). */
  units: number;
  /** Own asking rate per unit per month (D1). */
  askingRate: number;
  /** Share of available units vacant for reasons other than turnover (seasonality, demand, structural), 0..1. */
  otherVacancy: number;
  /** Move-outs (or stays) per occupied unit per year. */
  moveOutsPerYear: number;
  /** Days a unit stands empty after each move-out before the next occupant pays. */
  daysToReoccupy: number;
  /** Achieved rate as a share of the asking rate, after discounts and concessions, 0..2. */
  rateRealization: number;
  /** Share of billed occupancy revenue not collected, 0..1. */
  creditLoss: number;
  /** Ancillary revenue per occupied unit per month. */
  ancillaryPerOccupiedUnit: number;
  /** Operating expenses that do not vary with occupancy, per year. */
  fixedOperatingExpenses: number;
  /** Operating cost per occupied unit per month. */
  variableCostPerOccupiedUnit: number;
  /** Make-ready, acquisition and leasing cost per move-in. */
  costPerTurn: number;
  /** Management fee as a share of total revenue (imputed at market when self-managed, O9), 0..1. */
  managementFeeRate: number;
  /** Recurring capital expenditure per available unit per year (capitalized). */
  recurringCapexPerUnit: number;
  /** Gross undepreciated cost basis at the start of the year (D2). */
  grossCapital: number;
  /** One-time investment made at the start of the year (scenario projects). Added to the cost basis. */
  projectInvestment: number;
  /** Share of gross capital funded with debt, 0..0.95. Applies to the project investment too. */
  loanToCost: number;
  /** Interest rate on debt (interest-only), 0..1. */
  interestRate: number;
  /** Share of the cost basis that is depreciable (excludes land), 0..1. */
  depreciableShare: number;
  /** Useful life for straight-line depreciation, years. */
  usefulLifeYears: number;
  /** Entity income tax rate; 0 for pass-through ownership, 0..1. */
  taxRate: number;
  /** Capitalization rate for valuation, 0..1 exclusive. */
  capRate: number;
}

export interface Operations {
  physicalOccupancy: number;
  occupiedUnits: number;
  moveIns: number;
  turnoverVacancy: number;
}

export interface IncomeStatement {
  potentialRevenue: number;
  vacancyLoss: number;
  concessionLoss: number;
  billedOccupancyRevenue: number;
  creditLoss: number;
  occupancyRevenue: number;
  ancillaryRevenue: number;
  totalRevenue: number;
  fixedOperatingExpenses: number;
  variableOperatingExpenses: number;
  turnoverCosts: number;
  managementFee: number;
  totalOperatingExpenses: number;
  noi: number;
  depreciation: number;
  ebit: number;
  interest: number;
  preTaxIncome: number;
  incomeTax: number;
  netIncome: number;
}

export interface CashFlowStatement {
  netIncome: number;
  depreciation: number;
  operatingCashFlow: number;
  recurringCapex: number;
  projectInvestment: number;
  investingCashFlow: number;
  debtDrawn: number;
  equityContributed: number;
  financingCashFlow: number;
  netCashFlow: number;
  /** Recurring cash available to owners: NOI − recurring capex − interest − tax. */
  recurringFreeCashFlow: number;
}

/** End-of-year balance sheet, starting from a newly acquired asset with no cash and no distributions. */
export interface BalanceSheet {
  propertyAtCost: number;
  accumulatedDepreciation: number;
  netProperty: number;
  cash: number;
  totalAssets: number;
  debt: number;
  contributedEquity: number;
  retainedEarnings: number;
  totalEquity: number;
  totalLiabilitiesAndEquity: number;
}

export interface Valuation {
  assetValue: number | null;
  equityValue: number | null;
  /** Annual cash return on contributed equity (recurring free cash flow / equity). */
  cashOnCash: number | null;
}

export interface SimulationOutput {
  operations: Operations;
  income: IncomeStatement;
  cashFlow: CashFlowStatement;
  balanceSheet: BalanceSheet;
  averageInvestedCapital: number;
  roo: RooOutput;
  /** EO = Physical Occupancy × Rate Realization × Credit Realization (§4.2). */
  drivers: { physicalOccupancy: number; rateRealization: number; creditRealization: number };
  valuation: Valuation;
}

function validate(input: SimulatorInput, prefix = ""): Validator {
  const v = new Validator();
  const f = (k: keyof SimulatorInput) => `${prefix}${k}`;
  v.positive(f("units"), input.units);
  v.nonNegative(f("askingRate"), input.askingRate);
  v.between(f("otherVacancy"), input.otherVacancy, 0, 1);
  v.nonNegative(f("moveOutsPerYear"), input.moveOutsPerYear);
  v.between(f("daysToReoccupy"), input.daysToReoccupy, 0, 3650);
  v.between(f("rateRealization"), input.rateRealization, 0, 2);
  v.between(f("creditLoss"), input.creditLoss, 0, 1);
  v.nonNegative(f("ancillaryPerOccupiedUnit"), input.ancillaryPerOccupiedUnit);
  v.nonNegative(f("fixedOperatingExpenses"), input.fixedOperatingExpenses);
  v.nonNegative(f("variableCostPerOccupiedUnit"), input.variableCostPerOccupiedUnit);
  v.nonNegative(f("costPerTurn"), input.costPerTurn);
  v.between(f("managementFeeRate"), input.managementFeeRate, 0, 1);
  v.nonNegative(f("recurringCapexPerUnit"), input.recurringCapexPerUnit);
  v.positive(f("grossCapital"), input.grossCapital);
  v.nonNegative(f("projectInvestment"), input.projectInvestment);
  v.between(f("loanToCost"), input.loanToCost, 0, 0.95);
  v.between(f("interestRate"), input.interestRate, 0, 1);
  v.between(f("depreciableShare"), input.depreciableShare, 0, 1);
  v.positive(f("usefulLifeYears"), input.usefulLifeYears);
  v.between(f("taxRate"), input.taxRate, 0, 1);
  if (v.finite(f("capRate"), input.capRate) && (input.capRate <= 0 || input.capRate >= 1)) {
    v.fail(f("capRate"), "invalid-cap-rate", "Cap rate must be greater than 0% and less than 100%.");
  }
  return v;
}

export function simulateAsset(input: SimulatorInput): Result<SimulationOutput> {
  const v = validate(input);
  if (!v.valid) return invalid(v.issues);
  const i = input;

  // Operations (§14.2)
  const turnDays = (i.moveOutsPerYear * i.daysToReoccupy) / 365;
  const po = (1 - i.otherVacancy) / (1 + turnDays);
  const occupiedUnits = i.units * po;
  const moveIns = occupiedUnits * i.moveOutsPerYear;

  // Income statement
  const potentialRevenue = i.units * i.askingRate * 12;
  const occupiedPotential = potentialRevenue * po;
  const vacancyLoss = potentialRevenue - occupiedPotential;
  const billedOccupancyRevenue = occupiedPotential * i.rateRealization;
  const concessionLoss = occupiedPotential - billedOccupancyRevenue;
  const creditLoss = billedOccupancyRevenue * i.creditLoss;
  const occupancyRevenue = billedOccupancyRevenue - creditLoss;
  const ancillaryRevenue = occupiedUnits * i.ancillaryPerOccupiedUnit * 12;
  const totalRevenue = occupancyRevenue + ancillaryRevenue;
  const variableOperatingExpenses = occupiedUnits * i.variableCostPerOccupiedUnit * 12;
  const turnoverCosts = moveIns * i.costPerTurn;
  const managementFee = totalRevenue * i.managementFeeRate;
  const totalOperatingExpenses = i.fixedOperatingExpenses + variableOperatingExpenses + turnoverCosts + managementFee;
  const noi = totalRevenue - totalOperatingExpenses;

  // Capital: project at the start of the year; recurring capex through the year (§14.3).
  const recurringCapex = i.units * i.recurringCapexPerUnit;
  const openingCost = i.grossCapital + i.projectInvestment;
  const closingCost = openingCost + recurringCapex;
  const averageInvestedCapital = (openingCost + closingCost) / 2;
  const depreciation = (averageInvestedCapital * i.depreciableShare) / i.usefulLifeYears;

  const ebit = noi - depreciation;
  const debt = i.loanToCost * openingCost;
  const interest = debt * i.interestRate;
  const preTaxIncome = ebit - interest;
  const incomeTax = Math.max(0, preTaxIncome) * i.taxRate;
  const netIncome = preTaxIncome - incomeTax;

  // Cash flow
  const operatingCashFlow = netIncome + depreciation;
  const debtDrawn = i.loanToCost * i.projectInvestment;
  const equityContributed = i.projectInvestment - debtDrawn;
  const investingCashFlow = -(recurringCapex + i.projectInvestment);
  const financingCashFlow = debtDrawn + equityContributed;
  const netCashFlow = operatingCashFlow + investingCashFlow + financingCashFlow;
  const recurringFreeCashFlow = noi - recurringCapex - interest - incomeTax;

  // Balance sheet: asset acquired at the start of the year, funded with debt and equity; no distributions.
  const contributedEquity = openingCost - debt;
  const balanceSheet: BalanceSheet = {
    propertyAtCost: closingCost,
    accumulatedDepreciation: depreciation,
    netProperty: closingCost - depreciation,
    cash: netCashFlow,
    totalAssets: closingCost - depreciation + netCashFlow,
    debt,
    contributedEquity,
    retainedEarnings: netIncome,
    totalEquity: contributedEquity + netIncome,
    totalLiabilitiesAndEquity: debt + contributedEquity + netIncome,
  };

  const rooResult = returnOnOccupancy({
    lens: "asset",
    noi,
    potentialRevenue,
    occupancyRevenue,
    ancillaryRevenue,
    averageInvestedCapital,
  });
  if (rooResult.status !== "ok") throw new Error("Simulator produced inputs the ROO engine rejected.");

  const assetValue = noi > 0 ? noi / i.capRate : null;
  const warnings: Notice[] = [...rooResult.warnings];
  if (noi <= 0) {
    warnings.push({
      code: "non-positive-noi",
      message: "NOI is zero or negative, so a cap-rate value is not meaningful.",
    });
  }
  if (netCashFlow < 0) {
    warnings.push({
      code: "funding-required",
      message: "Year-one cash flow is negative: the owner must fund the shortfall shown as negative cash.",
    });
  }

  return ok(
    {
      operations: { physicalOccupancy: po, occupiedUnits, moveIns, turnoverVacancy: 1 - i.otherVacancy - po },
      income: {
        potentialRevenue,
        vacancyLoss,
        concessionLoss,
        billedOccupancyRevenue,
        creditLoss,
        occupancyRevenue,
        ancillaryRevenue,
        totalRevenue,
        fixedOperatingExpenses: i.fixedOperatingExpenses,
        variableOperatingExpenses,
        turnoverCosts,
        managementFee,
        totalOperatingExpenses,
        noi,
        depreciation,
        ebit,
        interest,
        preTaxIncome,
        incomeTax,
        netIncome,
      },
      cashFlow: {
        netIncome,
        depreciation,
        operatingCashFlow,
        recurringCapex,
        projectInvestment: i.projectInvestment,
        investingCashFlow,
        debtDrawn,
        equityContributed,
        financingCashFlow,
        netCashFlow,
        recurringFreeCashFlow,
      },
      balanceSheet,
      averageInvestedCapital,
      roo: rooResult.value,
      drivers: {
        physicalOccupancy: po,
        rateRealization: i.rateRealization,
        creditRealization: 1 - i.creditLoss,
      },
      valuation: {
        assetValue,
        equityValue: assetValue === null ? null : assetValue - debt,
        cashOnCash: contributedEquity > 0 ? recurringFreeCashFlow / contributedEquity : null,
      },
    },
    "currency",
    {
      warnings,
      assumptions: [
        "One stabilized year. Physical occupancy = (1 − other vacancy) / (1 + move-outs × days to re-occupy / 365).",
        "Potential revenue at the business's own asking rate (methodology D1).",
        "Asset ROO: NOI over average gross undepreciated cost basis (methodology §5.1).",
        "Project investment is made at the start of the year and funded with debt at the same loan-to-cost and equity for the rest.",
        "Debt is interest-only. Recurring capex is capitalized evenly through the year.",
        "Balance sheet starts from a newly acquired asset with no cash, and no distributions are paid during the year.",
        "Value = NOI / cap rate, assuming the year's NOI is sustainable.",
      ],
    },
  );
}

// ---------------------------------------------------------------------------
// Scenarios
// ---------------------------------------------------------------------------

/** Changes applied to a baseline. Percent changes are fractions (0.03 = +3%); point changes are fractions too (0.01 = +1 pt). */
export interface ScenarioLevers {
  askingRateChange: number;
  otherVacancyChange: number;
  moveOutsChange: number;
  daysToReoccupyChange: number;
  rateRealizationChange: number;
  creditLossChange: number;
  ancillaryChange: number;
  fixedOpexChange: number;
  variableCostChange: number;
  costPerTurnChange: number;
  projectInvestment: number;
}

export const NO_LEVERS: ScenarioLevers = {
  askingRateChange: 0,
  otherVacancyChange: 0,
  moveOutsChange: 0,
  daysToReoccupyChange: 0,
  rateRealizationChange: 0,
  creditLossChange: 0,
  ancillaryChange: 0,
  fixedOpexChange: 0,
  variableCostChange: 0,
  costPerTurnChange: 0,
  projectInvestment: 0,
};

export const LEVER_LABELS: Record<keyof ScenarioLevers, string> = {
  askingRateChange: "Asking rate",
  otherVacancyChange: "Other vacancy",
  moveOutsChange: "Move-outs (retention)",
  daysToReoccupyChange: "Days to re-occupy",
  rateRealizationChange: "Rate realization",
  creditLossChange: "Credit loss",
  ancillaryChange: "Ancillary revenue",
  fixedOpexChange: "Fixed operating expenses",
  variableCostChange: "Variable cost",
  costPerTurnChange: "Cost per turn",
  projectInvestment: "Project investment",
};

/** Order in which levers are applied for the NOI bridge. */
export const LEVER_ORDER = Object.keys(LEVER_LABELS) as (keyof ScenarioLevers)[];

/** Apply levers to a baseline. Values are not clamped; validation reports anything out of range. */
export function applyLevers(base: SimulatorInput, l: Partial<ScenarioLevers>): SimulatorInput {
  const x = { ...NO_LEVERS, ...l };
  return {
    ...base,
    askingRate: base.askingRate * (1 + x.askingRateChange),
    otherVacancy: base.otherVacancy + x.otherVacancyChange,
    moveOutsPerYear: base.moveOutsPerYear * (1 + x.moveOutsChange),
    daysToReoccupy: base.daysToReoccupy + x.daysToReoccupyChange,
    rateRealization: base.rateRealization + x.rateRealizationChange,
    creditLoss: base.creditLoss + x.creditLossChange,
    ancillaryPerOccupiedUnit: base.ancillaryPerOccupiedUnit * (1 + x.ancillaryChange),
    fixedOperatingExpenses: base.fixedOperatingExpenses * (1 + x.fixedOpexChange),
    variableCostPerOccupiedUnit: base.variableCostPerOccupiedUnit * (1 + x.variableCostChange),
    costPerTurn: base.costPerTurn * (1 + x.costPerTurnChange),
    projectInvestment: base.projectInvestment + x.projectInvestment,
  };
}

export interface FactorAttribution {
  factor: "margin" | "economicOccupancy" | "ancillaryFactor" | "capacityYield";
  /** Change in ROO attributed to this factor, in ratio points (0.001 = 0.1 pt). */
  contribution: number;
}

export interface BridgeStep {
  lever: keyof ScenarioLevers;
  noiChange: number;
  rooChange: number;
}

export interface ScenarioOutput {
  baseline: SimulationOutput;
  scenario: SimulationOutput;
  /** ROO change split across the factors by their share of the log change (§14.4). */
  attribution: FactorAttribution[] | null;
  /** Levers applied one at a time in LEVER_ORDER; steps sum to the total change. */
  bridge: BridgeStep[];
  incremental: IncrementalRooOutput | null;
}

const FACTORS = ["margin", "economicOccupancy", "ancillaryFactor", "capacityYield"] as const;

export function simulateScenario(base: SimulatorInput, levers: Partial<ScenarioLevers>): Result<ScenarioOutput> {
  const b = simulateAsset(base);
  if (b.status !== "ok") return b;
  const scenarioInput = applyLevers(base, levers);
  const sv = validate(scenarioInput, "scenario.");
  if (!sv.valid) return invalid(sv.issues);
  const s = simulateAsset(scenarioInput);
  if (s.status !== "ok") return s;

  const bOut = b.value;
  const sOut = s.value;

  // Factor attribution: Δ ln ROO = Σ Δ ln factor. Defined when ROO and every factor are positive in both.
  let attribution: FactorAttribution[] | null = null;
  const bRoo = bOut.roo.roo.value;
  const sRoo = sOut.roo.roo.value;
  const logs = FACTORS.map((k) => {
    const bf = bOut.roo.factors[k].value;
    const sf = sOut.roo.factors[k].value;
    return bf !== null && sf !== null && bf > 0 && sf > 0 ? Math.log(sf / bf) : null;
  });
  if (bRoo !== null && sRoo !== null && bRoo > 0 && sRoo > 0 && logs.every((x) => x !== null)) {
    const total = Math.log(sRoo / bRoo);
    const delta = sRoo - bRoo;
    attribution = FACTORS.map((factor, idx) => ({
      factor,
      contribution: total === 0 ? 0 : (delta * logs[idx]!) / total,
    }));
  }

  // Sequential bridge.
  const bridge: BridgeStep[] = [];
  const applied: Partial<ScenarioLevers> = {};
  let prev = bOut;
  const full = { ...NO_LEVERS, ...levers };
  for (const lever of LEVER_ORDER) {
    if (full[lever] === 0) continue;
    applied[lever] = full[lever];
    const step = simulateAsset(applyLevers(base, applied));
    if (step.status !== "ok") return invalid([{ field: `scenario.${lever}`, code: "invalid-step", message: `The ${LEVER_LABELS[lever].toLowerCase()} change produces an invalid input.` }]);
    bridge.push({
      lever,
      noiChange: step.value.income.noi - prev.income.noi,
      rooChange: (step.value.roo.roo.value ?? 0) - (prev.roo.roo.value ?? 0),
    });
    prev = step.value;
  }

  let incremental: IncrementalRooOutput | null = null;
  if (full.projectInvestment !== 0) {
    const inc = incrementalRoo({
      baseline: { return: bOut.income.noi, investedCapital: bOut.averageInvestedCapital },
      scenario: { return: sOut.income.noi, investedCapital: sOut.averageInvestedCapital },
    });
    if (inc.status === "ok") incremental = inc.value;
  }

  return ok({ baseline: bOut, scenario: sOut, attribution, bridge, incremental }, "currency", {
    warnings: s.warnings,
    assumptions: b.assumptions,
  });
}
