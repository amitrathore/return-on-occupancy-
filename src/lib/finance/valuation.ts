/**
 * Asset valuation from NOI (brief §13.5).
 *
 * Value = sustainable annual NOI / cap rate. This is a real-estate asset
 * valuation convention, not an enterprise valuation and not an appraisal.
 */

import { invalid, ok, undef, type Result } from "./result";
import { Validator } from "./validation";

/** Cap rates are accepted in (0, 1). Zero or negative is a validation error (reference test B8). */
function validateCapRate(v: Validator, field: string, value: unknown): void {
  if (!v.finite(field, value)) return;
  if (value <= 0 || value >= 1) {
    v.fail(field, "invalid-cap-rate", "Cap rate must be greater than 0% and less than 100%.");
  }
}

export interface ImpliedValueInput {
  annualNoi: number;
  capRate: number;
}

export function impliedAssetValue(input: ImpliedValueInput): Result {
  const v = new Validator();
  v.finite("annualNoi", input.annualNoi);
  validateCapRate(v, "capRate", input.capRate);
  if (!v.valid) return invalid(v.issues);
  if (input.annualNoi <= 0) {
    return undef(
      { code: "non-positive-noi", message: "NOI is zero or negative, so a cap-rate value is not meaningful." },
      "currency",
    );
  }
  return ok(input.annualNoi / input.capRate, "currency", {
    assumptions: ["Value = sustainable annual NOI / cap rate. Not an appraisal."],
  });
}

export interface AssetValueSimulatorInput {
  units: number;
  /** Sustainable NOI improvement per unit per month. */
  monthlyNoiUpliftPerUnit: number;
  capRate: number;
  /** Optional current annual NOI for current/projected value. */
  currentAnnualNoi?: number;
  /** Optional alternative cap rate for sensitivity. */
  alternativeCapRate?: number;
  /** One-time implementation cost, shown separately from sustainable NOI. */
  implementationCost?: number;
}

export interface AssetValueSimulatorOutput {
  annualNoiImprovement: number;
  valueIncrease: number;
  valueIncreaseNetOfImplementation: number | null;
  currentValue: number | null;
  projectedValue: number | null;
  alternative: { capRate: number; valueIncrease: number } | null;
}

export function assetValueSimulator(input: AssetValueSimulatorInput): Result<AssetValueSimulatorOutput> {
  const v = new Validator();
  v.nonNegative("units", input.units);
  v.finite("monthlyNoiUpliftPerUnit", input.monthlyNoiUpliftPerUnit);
  validateCapRate(v, "capRate", input.capRate);
  if (input.currentAnnualNoi !== undefined) v.finite("currentAnnualNoi", input.currentAnnualNoi);
  if (input.alternativeCapRate !== undefined) validateCapRate(v, "alternativeCapRate", input.alternativeCapRate);
  if (input.implementationCost !== undefined) v.nonNegative("implementationCost", input.implementationCost);
  if (!v.valid) return invalid(v.issues);

  const annualNoiImprovement = input.units * input.monthlyNoiUpliftPerUnit * 12;
  const valueIncrease = annualNoiImprovement / input.capRate;
  const current = input.currentAnnualNoi;
  return ok(
    {
      annualNoiImprovement,
      valueIncrease,
      valueIncreaseNetOfImplementation:
        input.implementationCost === undefined ? null : valueIncrease - input.implementationCost,
      currentValue: current === undefined ? null : current / input.capRate,
      projectedValue: current === undefined ? null : (current + annualNoiImprovement) / input.capRate,
      alternative:
        input.alternativeCapRate === undefined
          ? null
          : { capRate: input.alternativeCapRate, valueIncrease: annualNoiImprovement / input.alternativeCapRate },
    },
    "currency",
    {
      assumptions: [
        "Annual NOI improvement = units × monthly uplift per unit × 12.",
        "Assumes the NOI improvement is sustainable and the cap rate is unchanged.",
        "Not an appraisal or investment forecast.",
      ],
    },
  );
}
