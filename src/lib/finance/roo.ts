/**
 * Return on Occupancy (methodology §4–§9).
 *
 *   ROO = R / IC
 *       = Margin × Economic Occupancy × (1 + Ancillary Ratio) × Capacity Yield
 *
 * ROO is computed directly as R / IC. The factors are computed independently
 * and checked against it (§4.4).
 */

import { annualization, isValidPeriod, type Period } from "./period";
import {
  invalid,
  ok,
  safeDivide,
  undef,
  type Notice,
  type Result,
  type ValidResult,
} from "./result";
import { Validator } from "./validation";

export type RooLens = "asset" | "enterprise";

interface RooCommonInput {
  /** PR: occupancy revenue at the business's own asking rate, for the period (D1). */
  potentialRevenue: number;
  /** RR_core: realized occupancy revenue (net of concessions and credit loss), for the period. */
  occupancyRevenue: number;
  /** A: realized ancillary revenue, for the period (D4). Defaults to 0. */
  ancillaryRevenue?: number;
  /** IC: average invested capital over the period (see `averageInvestedCapital`). */
  averageInvestedCapital: number;
  /**
   * Period the revenue and return figures cover. Omit when figures are already
   * annual. A non-annual period is annualized on actual calendar days (§3.2).
   */
  period?: Period;
}

/** Asset ROO: NOI over gross undepreciated cost basis (§5.1). Default public lens. */
export interface AssetRooInput extends RooCommonInput {
  lens: "asset";
  noi: number;
}

/** Enterprise ROO: NOPAT over net operating invested capital (§5.2). */
export interface EnterpriseRooInput extends RooCommonInput {
  lens: "enterprise";
  nopat: number;
}

export type RooInput = AssetRooInput | EnterpriseRooInput;

export interface RooFactors {
  /** R / RR (total realized revenue, including ancillary). */
  margin: ValidResult;
  /** RR_core / PR. */
  economicOccupancy: ValidResult;
  /** 1 + A / RR_core. Equals 1 when there is no ancillary revenue. */
  ancillaryFactor: ValidResult;
  /** PR / IC. */
  capacityYield: ValidResult;
}

export interface RooOutput {
  lens: RooLens;
  /** Annual ROO = R / IC. */
  roo: ValidResult;
  factors: RooFactors;
  /** Whether M × EO × (1 + a) × CY can be shown; false when any factor is undefined. */
  decomposition: { available: true } | { available: false; reason: Notice };
  /** R / PR: return per dollar of revenue potential. Shown when ROO is not meaningful (D3). */
  returnOnRevenuePotential: ValidResult;
  /** Annual figures actually used. */
  annual: {
    return: number;
    potentialRevenue: number;
    occupancyRevenue: number;
    ancillaryRevenue: number;
    realizedRevenue: number;
    averageInvestedCapital: number;
    factor: number;
  };
}

/** Capacity Yield above this triggers the capital-light warning (D3). */
export const CAPITAL_LIGHT_THRESHOLD = 1;

/** Relative tolerance for the identity check (§4.4). */
export const IDENTITY_TOLERANCE = 1e-9;

const CAPITAL_LIGHT: Notice = {
  code: "capital-light",
  message:
    "Invested capital is less than one year of potential revenue. ROO is dominated by the capital basis and is not comparable with asset-owning businesses.",
};

const CAPITAL_NOT_MEANINGFUL: Notice = {
  code: "capital-not-positive",
  message:
    "Invested capital is zero or negative, so a return on capital is not meaningful. Return on revenue potential is shown instead.",
};

export function returnOnOccupancy(input: RooInput): Result<RooOutput> {
  const v = new Validator();
  const raw = input as unknown as Record<string, unknown>;

  // Lens integrity (§5.3): never mix an Asset numerator with an Enterprise denominator.
  if (input.lens === "asset") {
    if ("nopat" in raw) v.fail("nopat", "lens-mismatch", "Asset ROO uses NOI, not NOPAT.");
    v.finite("noi", raw["noi"]);
  } else if (input.lens === "enterprise") {
    if ("noi" in raw) v.fail("noi", "lens-mismatch", "Enterprise ROO uses NOPAT, not NOI.");
    v.finite("nopat", raw["nopat"]);
  } else {
    v.fail("lens", "unknown-lens", "Lens must be 'asset' or 'enterprise'.");
  }

  v.nonNegative("potentialRevenue", input.potentialRevenue);
  v.nonNegative("occupancyRevenue", input.occupancyRevenue);
  if (input.ancillaryRevenue !== undefined) v.nonNegative("ancillaryRevenue", input.ancillaryRevenue);
  v.finite("averageInvestedCapital", input.averageInvestedCapital);
  if (input.period && !isValidPeriod(input.period)) {
    v.fail("period", "invalid-period", "Period must have valid dates with the end after the start.");
  }
  if (!v.valid) return invalid(v.issues);

  const ann = input.period ? annualization(input.period) : null;
  const f = ann?.factor ?? 1;
  const R = (input.lens === "asset" ? input.noi : input.nopat) * f;
  const PR = input.potentialRevenue * f;
  const RRc = input.occupancyRevenue * f;
  const A = (input.ancillaryRevenue ?? 0) * f;
  const RR = RRc + A;
  const IC = input.averageInvestedCapital;

  const topWarnings: Notice[] = [...(ann?.warnings ?? [])];
  const assumptions: string[] = [
    input.lens === "asset"
      ? "Asset lens: NOI over gross undepreciated cost basis (methodology §5.1)."
      : "Enterprise lens: NOPAT over net operating invested capital (methodology §5.2).",
    "Potential revenue at the business's own asking rate (methodology D1).",
    ...(ann?.assumptions ?? []),
  ];

  // Factors
  const margin = safeDivide(R, RR, "ratio", {
    code: "no-realized-revenue",
    message: "Realized revenue is zero, so Margin is undefined.",
  });
  const economicOccupancy = safeDivide(RRc, PR, "ratio", {
    code: "no-potential-revenue",
    message: "Potential revenue is zero, so Economic Occupancy is undefined.",
  });
  if (economicOccupancy.status === "ok" && economicOccupancy.value > 1) {
    economicOccupancy.warnings.push({
      code: "above-reference-rate",
      message:
        "Economic Occupancy is above 100%: realized occupancy revenue exceeds potential at the asking rate. This is valid and indicates pricing above the asking rate.",
    });
  }
  const ancillaryFactor: ValidResult =
    A === 0
      ? ok(1, "ratio")
      : RRc === 0
        ? undef(
            {
              code: "no-occupancy-revenue",
              message: "Occupancy revenue is zero, so the Ancillary Ratio is undefined.",
            },
            "ratio",
          )
        : ok(1 + A / RRc, "ratio");

  const capitalLight = IC > 0 && PR / IC > CAPITAL_LIGHT_THRESHOLD;
  const capacityYield: ValidResult =
    IC <= 0
      ? undef(CAPITAL_NOT_MEANINGFUL, "ratio")
      : ok(PR / IC, "ratio", { warnings: capitalLight ? [CAPITAL_LIGHT] : [] });

  const roo: ValidResult =
    IC <= 0
      ? undef(CAPITAL_NOT_MEANINGFUL, "ratio")
      : ok(R / IC, "ratio", { warnings: capitalLight ? [CAPITAL_LIGHT] : [] });
  if (capitalLight) topWarnings.push(CAPITAL_LIGHT);

  const returnOnRevenuePotential = safeDivide(R, PR, "ratio", {
    code: "no-potential-revenue",
    message: "Potential revenue is zero, so return on revenue potential is undefined.",
  });

  const factors: RooFactors = { margin, economicOccupancy, ancillaryFactor, capacityYield };
  const firstUndefined = Object.values(factors).find((r) => r.status === "undefined");
  const decomposition: RooOutput["decomposition"] =
    firstUndefined && firstUndefined.status === "undefined"
      ? { available: false, reason: firstUndefined.reason }
      : { available: true };

  if (decomposition.available && roo.status === "ok") {
    assertIdentity(roo.value, [
      margin.value!,
      economicOccupancy.value!,
      ancillaryFactor.value!,
      capacityYield.value!,
    ]);
  }

  return ok(
    {
      lens: input.lens,
      roo,
      factors,
      decomposition,
      returnOnRevenuePotential,
      annual: {
        return: R,
        potentialRevenue: PR,
        occupancyRevenue: RRc,
        ancillaryRevenue: A,
        realizedRevenue: RR,
        averageInvestedCapital: IC,
        factor: f,
      },
    },
    "ratio",
    { assumptions, warnings: topWarnings },
  );
}

/** Throws if the factor product does not reproduce ROO: that would be an engine bug, not bad input. */
function assertIdentity(roo: number, factors: number[]): void {
  const product = factors.reduce((a, b) => a * b, 1);
  const diff = Math.abs(product - roo);
  const scale = Math.max(Math.abs(roo), Number.EPSILON);
  if (diff / scale > IDENTITY_TOLERANCE && diff > 1e-15) {
    throw new Error(`ROO identity violated: factors give ${product}, direct ROO is ${roo}.`);
  }
}

// ---------------------------------------------------------------------------
// Building blocks for R
// ---------------------------------------------------------------------------

export type ManagementArrangement =
  /** Management fee is already included in operating expenses. */
  | { type: "third-party" }
  /** Self-managed: impute a market-rate fee as a share of total revenue (O9). */
  | { type: "self-managed"; marketFeeRate: number };

export interface NoiInput {
  occupancyRevenue: number;
  ancillaryRevenue?: number;
  /** Property operating expenses, excluding debt service, D&A, capex, income tax and unallocated corporate overhead. */
  operatingExpenses: number;
  management: ManagementArrangement;
}

export interface NoiOutput {
  noi: number;
  totalRevenue: number;
  imputedManagementFee: number;
}

/** Net Operating Income (methodology §5.1). */
export function netOperatingIncome(input: NoiInput): Result<NoiOutput> {
  const v = new Validator();
  v.nonNegative("occupancyRevenue", input.occupancyRevenue);
  if (input.ancillaryRevenue !== undefined) v.nonNegative("ancillaryRevenue", input.ancillaryRevenue);
  v.nonNegative("operatingExpenses", input.operatingExpenses);
  if (input.management.type === "self-managed") {
    v.between("management.marketFeeRate", input.management.marketFeeRate, 0, 1);
  }
  if (!v.valid) return invalid(v.issues);

  const totalRevenue = input.occupancyRevenue + (input.ancillaryRevenue ?? 0);
  const imputedManagementFee =
    input.management.type === "self-managed" ? totalRevenue * input.management.marketFeeRate : 0;
  const assumptions =
    input.management.type === "self-managed"
      ? [
          `Self-managed: market management fee of ${(input.management.marketFeeRate * 100).toFixed(2)}% of revenue imputed (methodology O9).`,
        ]
      : ["Management fee included in operating expenses."];
  return ok(
    { noi: totalRevenue - input.operatingExpenses - imputedManagementFee, totalRevenue, imputedManagementFee },
    "currency",
    { assumptions },
  );
}

export interface NopatInput {
  /** Earnings before interest and tax, after depreciation and corporate G&A. */
  ebit: number;
  /** Operating tax rate, 0..1. Use 0 for pass-through entities where appropriate. */
  operatingTaxRate: number;
}

/** NOPAT = EBIT × (1 − operating tax rate) (methodology §5.2). */
export function nopat(input: NopatInput): Result {
  const v = new Validator();
  v.finite("ebit", input.ebit);
  v.between("operatingTaxRate", input.operatingTaxRate, 0, 1);
  if (!v.valid) return invalid(v.issues);
  return ok(input.ebit * (1 - input.operatingTaxRate), "currency", {
    assumptions: [`Operating tax rate of ${(input.operatingTaxRate * 100).toFixed(2)}% applied to EBIT.`],
  });
}

// ---------------------------------------------------------------------------
// Incremental ROO (§9)
// ---------------------------------------------------------------------------

export interface IncrementalRooInput {
  baseline: { return: number; investedCapital: number };
  scenario: { return: number; investedCapital: number };
}

export interface IncrementalRooOutput {
  incrementalRoo: number;
  deltaReturn: number;
  deltaCapital: number;
  /** Baseline ROO, when meaningful. */
  baselineRoo: number | null;
  /** True when incremental ROO exceeds baseline ROO. */
  accretive: boolean | null;
}

export function incrementalRoo(input: IncrementalRooInput): Result<IncrementalRooOutput> {
  const v = new Validator();
  v.finite("baseline.return", input.baseline.return);
  v.finite("baseline.investedCapital", input.baseline.investedCapital);
  v.finite("scenario.return", input.scenario.return);
  v.finite("scenario.investedCapital", input.scenario.investedCapital);
  if (!v.valid) return invalid(v.issues);

  const deltaReturn = input.scenario.return - input.baseline.return;
  const deltaCapital = input.scenario.investedCapital - input.baseline.investedCapital;
  if (deltaCapital === 0) {
    return undef(
      {
        code: "no-capital-change",
        message:
          "The scenario uses no additional capital, so incremental ROO is undefined. Compare the change in return and in each factor instead.",
      },
      "ratio",
    );
  }
  const warnings: Notice[] =
    deltaCapital < 0
      ? [
          {
            code: "capital-released",
            message:
              "The scenario releases capital. Incremental ROO here is the return given up per dollar released; a lower figure is better.",
          },
        ]
      : [];
  const baselineRoo =
    input.baseline.investedCapital > 0 ? input.baseline.return / input.baseline.investedCapital : null;
  const inc = deltaReturn / deltaCapital;
  return ok(
    {
      incrementalRoo: inc,
      deltaReturn,
      deltaCapital,
      baselineRoo,
      accretive: baselineRoo === null || deltaCapital < 0 ? null : inc > baselineRoo,
    },
    "ratio",
    { warnings },
  );
}
