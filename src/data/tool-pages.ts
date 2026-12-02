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
  assessment: {
    eyebrow: "Self-assessment",
    purpose:
      "Assess how your organization manages the economics of occupancy across nine dimensions, from data visibility to governance, and get three priorities with the chapters and tools to start with. Eighteen questions, about ten minutes.",
    formulas: [
      { label: "Answers", text: "Each answer is one of five statements, scored 1 (Reactive) to 5 (Outcome-driven)" },
      { label: "Dimension score", text: "Mean of the dimension's two answers" },
      { label: "Overall score", text: "Mean of the nine dimension scores" },
      { label: "Level", text: "Nearest level: below 1.5 Reactive, 1.5–2.49 Measured, 2.5–3.49 Connected, 3.5–4.49 Predictive, 4.5+ Outcome-driven" },
      { label: "Priorities", text: "The three lowest-scoring dimensions; ties in the order listed" },
    ],
    howToRead: [
      "The overall level summarizes; the dimension scores are where the value is. Most organizations are at different levels in different areas.",
      "Start with the priorities: the weakest dimensions usually limit Return on Occupancy most.",
      "Repeat the assessment after six to twelve months to see progress.",
    ],
    limitations: [
      "A self-assessment of management practice, not an accreditation, audit or industry benchmark.",
      "Answers reflect the respondent's view; compare answers across a team for a fuller picture.",
      "Nothing you enter is stored or sent anywhere.",
    ],
    relatedChapters: ["building-an-occupancy-outcome-machine", "the-occupancy-outcome-machine", "managing-for-outcomes"],
    relatedFramework: ["return-on-occupancy"],
    relatedGlossary: ["occupancy-intelligence"],
  },
  "financial-simulator": {
    eyebrow: "Integrated simulator",
    purpose:
      "Start from a typical asset in one of fifteen industries, or your own numbers, and move the levers that management controls: price, vacancy, retention, time to re-occupy, concessions, collections, ancillary revenue, costs and capital. Every change flows through the income statement, cash flow and balance sheet to Return on Occupancy, NOI and asset value.",
    formulas: [
      { label: "Physical occupancy", text: "PO = (1 − other vacancy) ÷ (1 + move-outs per occupied unit-year × days to re-occupy ÷ 365)" },
      { label: "Occupancy revenue", text: "Units × asking rate × 12 × PO × rate realization × (1 − credit loss)" },
      { label: "NOI", text: "Occupancy + ancillary revenue − fixed − variable − turnover costs − management fee" },
      { label: "Asset ROO", text: "NOI ÷ average gross cost basis = Margin × Economic Occupancy × (1 + a) × Capacity Yield" },
      { label: "What moved ROO", text: "ΔROO split across factors in proportion to Δln(factor) ÷ Δln(ROO)" },
      { label: "What moved NOI", text: "Levers applied one at a time in a fixed order; steps sum to the total change" },
      { label: "Asset value", text: "NOI ÷ cap rate" },
    ],
    howToRead: [
      "Each industry starting point is a typical stabilized asset. Replace it with your own figures under Starting position.",
      "What moved ROO shows which of the factors changed. Retention and faster turns raise Economic Occupancy and often Margin; a capital project lowers Capacity Yield unless it earns its way back.",
      "What moved NOI ranks the levers by their effect in currency. The order of application affects how shared effects are split, not the total.",
      "When a project investment is entered, compare incremental NOI on the new capital with the baseline ROO: a project is accretive when it earns more than the asset already does.",
      "Copy the link to share a scenario. The link holds the inputs; nothing is stored on a server.",
    ],
    limitations: [
      "One stabilized year. Lease-up, seasonality within the year and multi-year growth are not modelled.",
      "Physical occupancy is a steady-state formula; it assumes move-outs are spread evenly through the year.",
      "Debt is interest-only and the balance sheet starts from a newly acquired asset with no distributions.",
      "Asset value assumes the year's NOI is sustainable and the cap rate does not change.",
    ],
    relatedChapters: ["the-financial-digital-twin", "the-occupancy-equation", "the-occupancy-pnl", "the-occupancy-balance-sheet", "occupancy-and-cash-flow"],
    relatedFramework: ["return-on-occupancy", "economic-occupancy", "financial-intelligence"],
    relatedGlossary: ["return-on-occupancy", "physical-occupancy", "rate-realization", "credit-realization", "capacity-yield", "time-to-occupancy"],
  },
  "roo-calculator": {
    eyebrow: "The occupancy equation",
    purpose:
      "Calculate Return on Occupancy and see where it comes from: Margin, Economic Occupancy and Capacity Yield. Use the Asset lens (NOI over cost basis) or the Enterprise lens (NOPAT over invested capital).",
    formulas: [
      { label: "Return on Occupancy", text: "Return ÷ average invested capital" },
      { label: "Decomposition", text: "Margin × Economic Occupancy × (1 + ancillary ratio) × Capacity Yield" },
      { label: "Margin", text: "Return ÷ realized revenue (occupancy + ancillary)" },
      { label: "Economic Occupancy", text: "Occupancy revenue ÷ (units × asking rate × 12)" },
      { label: "Capacity Yield", text: "Potential revenue ÷ average invested capital" },
      { label: "NOPAT (Enterprise lens)", text: "(NOI − depreciation − corporate overhead) × (1 − operating tax rate)" },
    ],
    howToRead: [
      "The factors multiply exactly to ROO, so a change in ROO can always be traced to the factor that moved.",
      "Higher physical occupancy bought with concessions shows up as flat Economic Occupancy and lower Margin.",
      "Capacity Yield above 100% means capital is less than one year of potential revenue; ROO is then dominated by the capital basis.",
      "If invested capital is zero or negative, ROO is not meaningful and return on revenue potential is shown instead.",
    ],
    limitations: [
      "Potential revenue assumes all units are available all year at a single asking rate; mixed unit types need a weighted rate.",
      "Use annual figures. For seasonal businesses use the trailing twelve months.",
      "Asset ROO uses gross undepreciated cost; at market value it simply equals the cap rate.",
    ],
    relatedChapters: ["the-occupancy-equation"],
    relatedFramework: ["return-on-occupancy", "economic-occupancy", "capital-intelligence"],
    relatedGlossary: ["return-on-occupancy", "margin", "economic-occupancy", "capacity-yield"],
  },
  "optimal-occupancy": {
    eyebrow: "Revenue intelligence",
    purpose:
      "Explore why 100% occupancy is not necessarily the most profitable point. Test a range of prices against a demand curve and see occupancy and annual profit at each.",
    formulas: [
      { label: "Occupancy at a price", text: "clamp(occupancy at anchor − sensitivity × (price − anchor price), 0, 100%)" },
      { label: "Revenue", text: "Price × units per day × 365 × occupancy" },
      { label: "Contribution", text: "Revenue − variable cost × occupied unit-days" },
      { label: "Annual profit", text: "Contribution − fixed annual cost" },
    ],
    howToRead: [
      "The best tested price usually sits below full occupancy: each extra occupied unit is bought with a lower price on every unit.",
      "In the shaded band, modelled demand exceeds capacity. Capacity is full, so prices there leave money on the table.",
      "Fixed costs move profit up or down but do not change the best price; variable costs and price sensitivity do.",
    ],
    limitations: [
      "Demand is modelled as linear; calibrate it to your observed demand.",
      "Ignores seasonality, segmentation, length of stay, competitor responses and legal or contractual pricing limits.",
    ],
    relatedChapters: ["the-economics-of-vacancy", "the-occupancy-equation"],
    relatedFramework: ["revenue-intelligence", "occupancy-intelligence"],
    relatedGlossary: ["physical-occupancy", "rate-realization", "contribution-margin"],
  },
  retention: {
    eyebrow: "Retention intelligence",
    purpose:
      "Estimate an occupant's lifetime contribution, what it costs to replace them, and how much longer stays are worth across a portfolio.",
    formulas: [
      { label: "Monthly contribution", text: "Revenue per occupant × contribution margin" },
      { label: "Lifetime contribution", text: "Monthly contribution × expected duration" },
      { label: "Replacement cost", text: "Acquisition cost + turnover cost + monthly contribution × vacancy months" },
      { label: "Turnovers per unit per year", text: "12 ÷ (duration + vacancy between occupants)" },
    ],
    howToRead: [
      "Every renewal avoids a full replacement cost: acquisition, turnover and the contribution lost while the unit is empty.",
      "The sensitivity table shows how strongly lifetime value and annual replacement cost depend on duration.",
      "Compare the annual saving from longer stays with the cost of the retention programme that would deliver it.",
    ],
    limitations: [
      "Assumes a steady state with constant duration, margin and vacancy.",
      "Future contribution is not discounted.",
      "Averages hide differences between occupant segments.",
    ],
    relatedChapters: ["the-economics-of-vacancy"],
    relatedFramework: ["retention-intelligence", "demand-intelligence"],
    relatedGlossary: ["occupant-lifetime-value", "retention-rate", "acquisition-cost", "time-to-occupancy"],
  },
  "capital-productivity": {
    eyebrow: "Capital intelligence",
    purpose:
      "Measure how productively capital is deployed in capacity: revenue and profit per dollar invested, capital per available and occupied unit, and return on capital.",
    formulas: [
      { label: "Annual revenue", text: "Units × utilization × annual revenue per occupied unit" },
      { label: "Profit after maintenance capital", text: "Revenue − operating expenses − maintenance capital" },
      { label: "Per dollar of capital", text: "Revenue (or profit) ÷ capital invested" },
      { label: "Capital per occupied unit", text: "Capital invested ÷ (units × utilization)" },
    ],
    howToRead: [
      "Capital per occupied unit rises as utilization falls: vacancy makes every occupied unit carry more capital.",
      "Profit per dollar after maintenance capital is a pre-financing return comparable to Asset ROO net of reserves.",
      "Comparing capital per unit across assets shows where capital buys the most earning capacity.",
    ],
    limitations: [
      "A single-period snapshot; does not model development timing, lease-up or exit value.",
      "Excludes financing; the return on capital is unlevered.",
      "Maintenance capital is an annual estimate, not a depreciation schedule.",
    ],
    relatedChapters: ["the-occupancy-equation"],
    relatedFramework: ["capital-intelligence", "return-on-occupancy"],
    relatedGlossary: ["invested-capital", "capacity-yield", "asset-productivity"],
  },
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
      "Values the real estate asset from NOI; enterprise valuation uses different methods.",
      "Assumes the NOI improvement is sustainable and the cap rate does not change.",
      "Does not model timing, financing, taxes or transaction costs.",
    ],
    relatedChapters: ["the-occupancy-equation"],
    relatedFramework: ["capital-intelligence", "financial-intelligence"],
    relatedGlossary: ["net-operating-income", "capitalization-rate"],
  },
};
