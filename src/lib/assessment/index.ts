/**
 * ROO maturity assessment (brief §13.10; book Chapter 35).
 *
 * Nine dimensions, two questions each. Every answer is one of five statements
 * mapped to maturity levels 1–5. Scoring (published on the tool page):
 *   - dimension score = mean of its answers (1–5)
 *   - overall score   = mean of the nine dimension scores
 *   - level           = nearest level: <1.5 Reactive … ≥4.5 Outcome-driven
 *   - recommendations = the three lowest-scoring dimensions (ties in listed order)
 * Educational self-assessment, not accreditation or a benchmark.
 */

export const LEVELS = [
  { level: 1, name: "Reactive", summary: "Decisions are largely manual and retrospective." },
  { level: 2, name: "Measured", summary: "Key operational metrics are tracked consistently." },
  { level: 3, name: "Connected", summary: "Operational and financial data are integrated; ROO can be computed." },
  { level: 4, name: "Predictive", summary: "Forecasts and scenarios guide decisions." },
  { level: 5, name: "Outcome-driven", summary: "Closed-loop optimization operates within governed limits." },
] as const;

export interface Question {
  id: string;
  prompt: string;
  /** Exactly five statements, index 0 = level 1 … index 4 = level 5. */
  options: [string, string, string, string, string];
}

export interface Dimension {
  id: string;
  name: string;
  questions: [Question, Question];
  /** What to do next, chapter slug and tool id. */
  next: string;
  chapter: { slug: string; title: string };
  tool?: { id: string; title: string };
}

export const DIMENSIONS: Dimension[] = [
  {
    id: "data",
    name: "Data visibility",
    questions: [
      {
        id: "data-1",
        prompt: "How do you see the performance of your capacity?",
        options: [
          "Through periodic reports assembled by hand from several systems.",
          "Through standard monthly reports with consistent occupancy and financial metrics.",
          "Through an integrated view combining operational and financial data by property.",
          "Through a current, unit-level view refreshed daily, with forecasts.",
          "Through a reconciled financial digital twin that drives decisions directly.",
        ],
      },
      {
        id: "data-2",
        prompt: "How is capacity measured?",
        options: [
          "As a count of units or an occupancy percentage at month-end.",
          "As average occupancy over the period, by property.",
          "In unit-time (unit-days or unit-months), with available and total capacity separated.",
          "In unit-time per unit, with potential revenue at the asking rate.",
          "In unit-time per unit, reconciled to the books and used in every financial measure.",
        ],
      },
    ],
    next: "Build a unit-time ledger reconciled to the books, and compute the occupancy equation from it.",
    chapter: { slug: "the-financial-digital-twin", title: "The Financial Digital Twin" },
    tool: { id: "roo-calculator", title: "Return on Occupancy Calculator" },
  },
  {
    id: "demand",
    name: "Demand intelligence",
    questions: [
      {
        id: "demand-1",
        prompt: "How do you measure acquisition?",
        options: [
          "We track marketing spend and the number of new occupants.",
          "We calculate cost per lease or booking for the business as a whole.",
          "We measure direct and fully loaded cost per occupancy by channel.",
          "We compare acquisition cost by channel with the lifetime value of occupants it brings.",
          "Acquisition spend is allocated continuously by expected lifetime contribution, and outcomes are tested.",
        ],
      },
      {
        id: "demand-2",
        prompt: "How well do you understand your demand funnel?",
        options: [
          "We know roughly how many new occupants we get.",
          "We track inquiries and conversions in total.",
          "We track conversion at every stage by channel and unit type.",
          "We forecast demand by segment and period and act on it.",
          "Demand forecasts feed pricing and marketing decisions automatically within limits.",
        ],
      },
    ],
    next: "Measure Cost Per Occupancy by channel and compare it with occupant lifetime value.",
    chapter: { slug: "cost-per-occupancy", title: "Cost Per Occupancy" },
    tool: { id: "cost-per-occupancy", title: "Cost Per Occupancy Calculator" },
  },
  {
    id: "pricing",
    name: "Pricing and revenue management",
    questions: [
      {
        id: "pricing-1",
        prompt: "How are prices set?",
        options: [
          "Prices change occasionally, by judgment.",
          "Prices follow a regular review against competitors.",
          "Prices are set by unit type and season using demand data.",
          "Prices are set using forecasts of demand and price response.",
          "Prices are optimized continuously for contribution and ROO within agreed limits.",
        ],
      },
      {
        id: "pricing-2",
        prompt: "How do you treat concessions and discounts?",
        options: [
          "We offer them when occupancy falls.",
          "We track how many we give.",
          "We measure their cost as a share of potential revenue (rate realization).",
          "We test whether they shorten vacancy by more than they cost.",
          "They are targeted by unit and season, and valued by their effect on ROO before use.",
        ],
      },
    ],
    next: "Measure rate realization against your asking rate and price for contribution, not occupancy.",
    chapter: { slug: "the-optimal-occupancy-curve", title: "The Optimal Occupancy Curve" },
    tool: { id: "optimal-occupancy", title: "Optimal Occupancy Simulator" },
  },
  {
    id: "forecasting",
    name: "Occupancy forecasting",
    questions: [
      {
        id: "forecasting-1",
        prompt: "How far ahead can you see occupancy?",
        options: [
          "We know current occupancy.",
          "We know scheduled move-ins and move-outs.",
          "We project occupancy from leases, notices and pipeline for the coming weeks.",
          "We forecast occupancy months ahead by unit type, with confidence ranges.",
          "Forecasts are updated continuously and drive pricing, staffing and marketing.",
        ],
      },
      {
        id: "forecasting-2",
        prompt: "How do you manage time to occupancy?",
        options: [
          "We fill units as they become vacant.",
          "We track average days vacant.",
          "We track each stage of the gap (notice, make-ready, leasing, move-in).",
          "We pre-lease and schedule make-ready from forecasts of departures.",
          "The gap is minimized automatically through forecasting, scheduling and pricing.",
        ],
      },
    ],
    next: "Track each stage of time to occupancy and value a day of vacancy in contribution.",
    chapter: { slug: "time-to-occupancy", title: "Time to Occupancy" },
    tool: { id: "vacancy-cost", title: "Cost of Vacancy Calculator" },
  },
  {
    id: "retention",
    name: "Retention",
    questions: [
      {
        id: "retention-1",
        prompt: "How do you approach renewals?",
        options: [
          "Renewal offers follow a fixed policy.",
          "We track renewal rates.",
          "We know the replacement cost of a departure.",
          "Renewal offers are set using the likelihood of each occupant leaving.",
          "Renewal offers are optimized for expected value and tested continuously.",
        ],
      },
      {
        id: "retention-2",
        prompt: "How do you understand occupant value?",
        options: [
          "We do not measure it.",
          "We know average length of stay.",
          "We calculate lifetime contribution.",
          "We calculate lifetime contribution by segment and acquisition channel.",
          "Lifetime value guides acquisition, pricing and service decisions automatically.",
        ],
      },
    ],
    next: "Calculate the replacement cost of a departure and set renewal offers by expected value.",
    chapter: { slug: "the-economics-of-retention", title: "The Economics of Retention" },
    tool: { id: "retention", title: "Retention and Lifetime Value Calculator" },
  },
  {
    id: "financial",
    name: "Financial integration",
    questions: [
      {
        id: "financial-1",
        prompt: "How do operations and finance connect?",
        options: [
          "Operations and finance report separately.",
          "Finance reviews operational metrics alongside the P&L monthly.",
          "The P&L is presented from potential revenue down, showing vacancy, concessions and credit loss.",
          "Costs are classified by behaviour (fixed, occupancy-variable, churn-driven) and forecast.",
          "Every operating decision is valued in its effect on NOI, cash and return on capital.",
        ],
      },
      {
        id: "financial-2",
        prompt: "Do you measure Return on Occupancy?",
        options: [
          "No.",
          "We measure NOI and occupancy, not return on capital.",
          "We compute ROO and its three factors periodically.",
          "We compute ROO by asset and explain its changes by factor.",
          "We manage to ROO spread, with an attribution waterfall each period.",
        ],
      },
    ],
    next: "Compute Return on Occupancy and its three factors for every asset.",
    chapter: { slug: "return-on-occupancy", title: "Return on Occupancy" },
    tool: { id: "roo-calculator", title: "Return on Occupancy Calculator" },
  },
  {
    id: "capital",
    name: "Capital allocation",
    questions: [
      {
        id: "capital-1",
        prompt: "How are capital projects approved?",
        options: [
          "By judgment and available budget.",
          "With a simple payback calculation.",
          "With an incremental return compared with the cost of capital.",
          "With incremental ROO, including downtime and maintenance capital.",
          "Through portfolio-wide ranking by incremental ROO, with results tracked after completion.",
        ],
      },
      {
        id: "capital-2",
        prompt: "How do you compare assets?",
        options: [
          "By occupancy and NOI.",
          "By NOI margin and yield on cost.",
          "By Return on Occupancy.",
          "By ROO spread over the cost of capital, decomposed by factor.",
          "By ROO spread, with capital recycled from low-spread assets to higher returns.",
        ],
      },
    ],
    next: "Approve growth capital on incremental ROO above the cost of capital, and compare assets by ROO spread.",
    chapter: { slug: "capital-productivity", title: "Capital Productivity" },
    tool: { id: "capital-productivity", title: "Capital Productivity Calculator" },
  },
  {
    id: "automation",
    name: "Decision automation",
    questions: [
      {
        id: "automation-1",
        prompt: "How are routine decisions made?",
        options: [
          "Manually, by individuals.",
          "Manually, following documented rules.",
          "With software recommendations that people review.",
          "With recommendations valued by expected effect on ROO, mostly accepted.",
          "Automatically within limits, with people handling exceptions.",
        ],
      },
      {
        id: "automation-2",
        prompt: "Do you know whether decisions worked?",
        options: [
          "Rarely.",
          "We review results for major decisions.",
          "We record significant decisions and their outcomes.",
          "We compare outcomes with expectations in a decision ledger.",
          "We test decisions against comparison groups and models learn from the results.",
        ],
      },
    ],
    next: "Start a decision ledger: value each significant decision before it is made and compare outcomes.",
    chapter: { slug: "the-economics-of-decisions", title: "The Economics of Decisions" },
  },
  {
    id: "governance",
    name: "Governance and accountability",
    questions: [
      {
        id: "governance-1",
        prompt: "How is performance owned?",
        options: [
          "Each function owns its own metrics.",
          "Leaders review a shared scorecard.",
          "Teams own the factor of ROO their decisions move.",
          "Incentives are tied to factor improvements and to ROO.",
          "Incentives are tied to ROO spread, measured through attribution, across all teams.",
        ],
      },
      {
        id: "governance-2",
        prompt: "How are automated decisions governed?",
        options: [
          "We do not use automated decisions.",
          "Automated tools are used without formal limits.",
          "Automated decisions have documented limits and owners.",
          "Limits, logging, fairness review and the ability to pause are in place.",
          "A governed outcome system operates with audited decisions, reviewed models and graded autonomy.",
        ],
      },
    ],
    next: "Assign each factor of ROO to an owner and set explicit limits for any automated decision.",
    chapter: { slug: "building-an-occupancy-outcome-machine", title: "Building an Occupancy Outcome Machine" },
  },
];

export type Answers = Record<string, number>;

export interface DimensionScore {
  id: string;
  name: string;
  score: number;
  level: (typeof LEVELS)[number];
}

export interface AssessmentResult {
  overall: number;
  level: (typeof LEVELS)[number];
  dimensions: DimensionScore[];
  priorities: Dimension[];
  answered: number;
  total: number;
}

/** Nearest maturity level for a score in [1, 5]. */
export function levelFor(score: number): (typeof LEVELS)[number] {
  const idx = Math.min(5, Math.max(1, Math.round(score))) - 1;
  return LEVELS[idx]!;
}

export const TOTAL_QUESTIONS = DIMENSIONS.length * 2;

/** Score a completed assessment. Throws if any answer is missing or out of range. */
export function scoreAssessment(answers: Answers): AssessmentResult {
  for (const d of DIMENSIONS) {
    for (const q of d.questions) {
      const a = answers[q.id];
      if (a === undefined || !Number.isInteger(a) || a < 1 || a > 5) {
        throw new Error(`Missing or invalid answer for ${q.id}`);
      }
    }
  }
  const dimensions = DIMENSIONS.map((d) => {
    const score = d.questions.reduce((s, q) => s + answers[q.id]!, 0) / d.questions.length;
    return { id: d.id, name: d.name, score, level: levelFor(score) };
  });
  const overall = dimensions.reduce((s, d) => s + d.score, 0) / dimensions.length;
  const priorities = [...dimensions]
    .map((d, i) => ({ d, i }))
    .sort((a, b) => a.d.score - b.d.score || a.i - b.i)
    .slice(0, 3)
    .map(({ d }) => DIMENSIONS.find((x) => x.id === d.id)!);
  return { overall, level: levelFor(overall), dimensions, priorities, answered: TOTAL_QUESTIONS, total: TOTAL_QUESTIONS };
}
