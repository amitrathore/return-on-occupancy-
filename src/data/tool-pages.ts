/**
 * Editorial content for calculator pages (brief §13): purpose, formula,
 * interpretation and limitations. Formulas follow docs/financial-methodology.md.
 */
import type { ToolId } from "./tools";

export interface ToolPage {
  eyebrow: string;
  purpose: string;
  formulas: { label: string; text: string }[];
  howToRead: string[];
  limitations: string[];
  relatedChapters: string[];
  relatedFramework: string[];
  relatedGlossary: string[];
}

export const TOOL_PAGES: Partial<Record<ToolId, ToolPage>> = {
  "vacancy-cost": {
    eyebrow: "Occupancy intelligence",
    purpose:
      "Quantify what unused capacity costs: the theoretical revenue lost at your asking rate, the contribution actually lost after costs avoided while units are empty, and the value of reaching a target occupancy.",
    formulas: [
      { label: "Vacant units", text: "Available capacity − occupied units" },
      { label: "Gross vacancy loss", text: "Vacant units × asking rate" },
      { label: "Lost contribution", text: "Vacant units × (asking rate − costs avoided while vacant)" },
      { label: "Annualization", text: "Per-night and per-day figures × 365; per-month × 12" },
    ],
    howToRead: [
      "Gross vacancy loss is the size of the opportunity, not the value you can capture.",
      "Lost contribution is the reduction in operating profit. In real estate, where most costs are fixed, it is close to the gross loss.",
      "The target-occupancy figure shows the contribution regained by filling units up to the target at the asking rate.",
    ],
    limitations: [
      "Assumes vacancy stays at the current snapshot for the period shown.",
      "Assumes vacant units could be filled at the asking rate. Realistic demand, concessions and acquisition cost reduce what is recoverable.",
      "Does not include turnover costs or the time needed to fill units.",
    ],
    relatedChapters: ["the-economics-of-vacancy", "the-occupiable-unit"],
    relatedFramework: ["occupancy-intelligence", "economic-occupancy"],
    relatedGlossary: ["cost-of-vacancy", "physical-occupancy", "time-to-occupancy"],
  },
  "cost-per-occupancy": {
    eyebrow: "Demand intelligence",
    purpose:
      "Measure acquisition efficiency: what it costs to secure each new booking, lease, occupant or contract, how long it takes to pay that cost back, and how it compares with the occupant's lifetime contribution.",
    formulas: [
      { label: "Direct cost per occupancy", text: "(Paid marketing + agency and technology fees) ÷ new agreements" },
      { label: "Fully loaded cost per occupancy", text: "(Direct cost + sales and leasing + other attributable cost) ÷ new agreements" },
      { label: "Payback period", text: "Fully loaded CPO ÷ monthly contribution per occupant" },
      { label: "Lifetime ratio", text: "(Monthly contribution × average duration) ÷ fully loaded CPO" },
    ],
    howToRead: [
      "Direct CPO isolates the cost of generating demand; fully loaded CPO adds the cost of converting it.",
      "A low CPO is not automatically good: cheap acquisition that brings short-staying occupants can lower lifetime contribution.",
      "The lifetime ratio shows how many times over an occupant repays their acquisition cost.",
    ],
    limitations: [
      "Attribution of costs to a period's new agreements is approximate, especially for long sales cycles.",
      "Monthly contribution must exclude acquisition cost, or it is counted twice.",
      "Averages hide variation by channel, unit type and season.",
    ],
    relatedChapters: ["the-occupancy-equation"],
    relatedFramework: ["demand-intelligence", "retention-intelligence"],
    relatedGlossary: ["cost-per-occupancy", "cost-per-lease", "acquisition-cost", "occupant-lifetime-value"],
  },
  "asset-value": {
    eyebrow: "Capital intelligence",
    purpose:
      "See how a sustainable improvement in net operating income translates into real estate asset value at a given capitalization rate, and how sensitive that value is to the cap rate.",
    formulas: [
      { label: "Annual NOI improvement", text: "Units × monthly NOI improvement per unit × 12" },
      { label: "Implied value increase", text: "Annual NOI improvement ÷ cap rate" },
      { label: "Implied value", text: "Sustainable annual NOI ÷ cap rate" },
    ],
    howToRead: [
      "Small, recurring per-unit improvements compound into large value changes because value is a multiple of NOI.",
      "One-time implementation costs are shown separately; they are not deducted from sustainable NOI.",
      "Compare results at two cap rates to see how much of the value depends on market pricing rather than operations.",
    ],
    limitations: [
      "This is a real estate asset valuation convention, not an enterprise valuation and not an appraisal.",
      "Assumes the NOI improvement is sustainable and the cap rate does not change.",
      "Does not model timing, financing, taxes or transaction costs.",
    ],
    relatedChapters: ["the-occupancy-equation"],
    relatedFramework: ["capital-intelligence", "financial-intelligence"],
    relatedGlossary: ["net-operating-income", "capitalization-rate"],
  },
};
