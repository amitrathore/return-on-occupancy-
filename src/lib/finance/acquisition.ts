/**
 * Cost Per Occupancy (brief §13.3; metric library).
 *
 * Direct CPO counts only paid demand generation (marketing, agencies, technology).
 * Fully loaded CPO adds sales/leasing costs and other attributable acquisition expense.
 */

import { invalid, ok, safeDivide, undef, type Result, type ValidResult } from "./result";
import { Validator } from "./validation";

export type AcquisitionBasis = "booking" | "lease" | "occupant" | "contract";

export interface CostPerOccupancyInput {
  /** What one "new occupancy agreement" means (labels only; the maths is identical). */
  basis?: AcquisitionBasis;
  paidMarketing: number;
  agencyAndTechnology: number;
  salesAndLeasing: number;
  otherAttributable: number;
  newAgreements: number;
  /** Optional, for payback and lifetime ratio. */
  averageDurationMonths?: number;
  /** Monthly contribution per occupant, EXCLUDING acquisition cost (avoid double counting). */
  averageMonthlyContribution?: number;
}

export interface CostPerOccupancyOutput {
  directCost: number;
  fullyLoadedCost: number;
  directCpo: ValidResult;
  fullyLoadedCpo: ValidResult;
  paybackMonths: ValidResult | null;
  lifetimeContribution: number | null;
  lifetimeToAcquisitionRatio: ValidResult | null;
}

const BASIS_NOUN: Record<AcquisitionBasis, string> = {
  booking: "bookings",
  lease: "leases",
  occupant: "occupants",
  contract: "contracts",
};

export function costPerOccupancy(input: CostPerOccupancyInput): Result<CostPerOccupancyOutput> {
  const v = new Validator();
  v.nonNegative("paidMarketing", input.paidMarketing);
  v.nonNegative("agencyAndTechnology", input.agencyAndTechnology);
  v.nonNegative("salesAndLeasing", input.salesAndLeasing);
  v.nonNegative("otherAttributable", input.otherAttributable);
  if (v.nonNegative("newAgreements", input.newAgreements) && !Number.isInteger(input.newAgreements)) {
    v.fail("newAgreements", "not-integer", "New agreements must be a whole number.");
  }
  if (input.averageDurationMonths !== undefined) v.nonNegative("averageDurationMonths", input.averageDurationMonths);
  if (input.averageMonthlyContribution !== undefined) v.finite("averageMonthlyContribution", input.averageMonthlyContribution);
  if (!v.valid) return invalid(v.issues);

  const noun = BASIS_NOUN[input.basis ?? "occupant"];
  const directCost = input.paidMarketing + input.agencyAndTechnology;
  const fullyLoadedCost = directCost + input.salesAndLeasing + input.otherAttributable;
  const noAgreements = {
    code: "no-new-agreements",
    message: `There were no new ${noun}, so cost per occupancy is undefined.`,
  };
  const directCpo = safeDivide(directCost, input.newAgreements, "currency/unit", noAgreements);
  const fullyLoadedCpo = safeDivide(fullyLoadedCost, input.newAgreements, "currency/unit", noAgreements);

  let paybackMonths: ValidResult | null = null;
  let lifetimeContribution: number | null = null;
  let lifetimeToAcquisitionRatio: ValidResult | null = null;

  const contribution = input.averageMonthlyContribution;
  if (contribution !== undefined && fullyLoadedCpo.status === "ok") {
    paybackMonths =
      contribution > 0
        ? ok(fullyLoadedCpo.value / contribution, "months")
        : undef(
            {
              code: "no-positive-contribution",
              message: "Monthly contribution is zero or negative, so the acquisition cost is never paid back.",
            },
            "months",
          );
    if (input.averageDurationMonths !== undefined) {
      lifetimeContribution = contribution * input.averageDurationMonths;
      lifetimeToAcquisitionRatio = safeDivide(lifetimeContribution, fullyLoadedCpo.value, "ratio", {
        code: "no-acquisition-cost",
        message: "Acquisition cost is zero, so the lifetime-to-acquisition ratio is undefined.",
      });
    }
  }

  return ok(
    {
      directCost,
      fullyLoadedCost,
      directCpo,
      fullyLoadedCpo,
      paybackMonths,
      lifetimeContribution,
      lifetimeToAcquisitionRatio,
    },
    "currency/unit",
    {
      assumptions: [
        "Direct cost = paid marketing + agency and technology fees.",
        "Fully loaded cost = direct cost + sales and leasing + other attributable acquisition expense.",
        "Monthly contribution excludes acquisition cost, so it is not counted twice.",
      ],
    },
  );
}
