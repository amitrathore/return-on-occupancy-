/**
 * Capital productivity (brief §13.8).
 * Revenue and operating profit per dollar of capital, and capital per unit.
 */

import { invalid, ok, safeDivide, undef, type Result, type ValidResult } from "./result";
import { Validator } from "./validation";

export interface CapitalProductivityInput {
  /** Capital invested to create or acquire the capacity. */
  investedCapital: number;
  /** Units of capacity created. */
  units: number;
  /** Physical occupancy, 0..1. */
  utilization: number;
  /** Effective annual revenue per occupied unit. */
  annualRevenuePerOccupiedUnit: number;
  /** Annual operating expenses. */
  operatingExpenses: number;
  /** Annual maintenance capital / reserves. */
  maintenanceCapital: number;
  /** Optional operating tax rate for an illustrative after-tax return. */
  operatingTaxRate?: number;
}

export interface CapitalProductivityOutput {
  annualRevenue: number;
  operatingProfit: number;
  /** Operating profit after maintenance capital. */
  profitAfterReserves: number;
  revenuePerDollar: ValidResult;
  profitPerDollar: ValidResult;
  capitalPerAvailableUnit: ValidResult;
  capitalPerOccupiedUnit: ValidResult;
  /** Illustrative after-tax return on capital. */
  illustrativeRoic: ValidResult;
}

export function capitalProductivity(input: CapitalProductivityInput): Result<CapitalProductivityOutput> {
  const v = new Validator();
  v.finite("investedCapital", input.investedCapital);
  v.nonNegative("units", input.units);
  v.between("utilization", input.utilization, 0, 1);
  v.nonNegative("annualRevenuePerOccupiedUnit", input.annualRevenuePerOccupiedUnit);
  v.nonNegative("operatingExpenses", input.operatingExpenses);
  v.nonNegative("maintenanceCapital", input.maintenanceCapital);
  if (input.operatingTaxRate !== undefined) v.between("operatingTaxRate", input.operatingTaxRate, 0, 1);
  if (!v.valid) return invalid(v.issues);

  const occupied = input.units * input.utilization;
  const annualRevenue = occupied * input.annualRevenuePerOccupiedUnit;
  const operatingProfit = annualRevenue - input.operatingExpenses;
  const profitAfterReserves = operatingProfit - input.maintenanceCapital;
  const tax = input.operatingTaxRate ?? 0;
  const capitalNotMeaningful = {
    code: "capital-not-positive",
    message: "Invested capital is zero or negative, so per-dollar measures are not meaningful.",
  };
  const perDollar = (x: number): ValidResult =>
    input.investedCapital <= 0 ? undef(capitalNotMeaningful, "ratio") : ok(x / input.investedCapital, "ratio");

  return ok(
    {
      annualRevenue,
      operatingProfit,
      profitAfterReserves,
      revenuePerDollar: perDollar(annualRevenue),
      profitPerDollar: perDollar(profitAfterReserves),
      capitalPerAvailableUnit: safeDivide(input.investedCapital, input.units, "currency/unit", {
        code: "no-units",
        message: "There are no units, so capital per unit is undefined.",
      }),
      capitalPerOccupiedUnit: safeDivide(input.investedCapital, occupied, "currency/unit", {
        code: "nothing-occupied",
        message: "No units are occupied, so capital per occupied unit is undefined.",
      }),
      illustrativeRoic: perDollar(profitAfterReserves * (1 - tax)),
    },
    "ratio",
    {
      assumptions: [
        "Annual revenue = units × utilization × effective annual revenue per occupied unit.",
        "Profit per dollar is after operating expenses and maintenance capital, before financing.",
        input.operatingTaxRate === undefined
          ? "Illustrative return on capital is pre-tax (no tax rate entered)."
          : `Illustrative return on capital applies a ${(tax * 100).toFixed(1)}% operating tax rate.`,
      ],
    },
  );
}
