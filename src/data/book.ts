/**
 * Book structure (brief §9.2). Working titles and sequence, subject to author review.
 *
 * Slugs are permanent, human-readable URL identifiers (/book/<slug>). They never
 * contain chapter numbers, because ordering may change (brief §6). Renaming a
 * slug after publication requires a redirect.
 *
 * A chapter appears in the public table of contents as "forthcoming" until its
 * content entry in src/content/book/<slug>.mdx passes the publishing gate.
 */

export interface BookPart {
  number: number;
  title: string;
  chapters: BookChapter[];
}

export interface BookChapter {
  slug: string;
  title: string;
  subject: string;
}

export interface BookMatter {
  slug: string;
  title: string;
  position: "front" | "back";
}

export const BOOK = {
  title: "Return on Occupancy",
  subtitle: "Engineering Financial Outcomes in the Occupancy Economy",
  author: "Amit Rathore",
  description:
    "A financial management framework for businesses that monetize physical capacity over time, connecting demand, occupancy, pricing, retention, operating costs and capital productivity to the P&L, balance sheet, cash flow and enterprise value.",
} as const;

export const FRONT_MATTER: BookMatter[] = [
  { slug: "preface", title: "Preface", position: "front" },
  { slug: "introduction", title: "Introduction", position: "front" },
];

export const BACK_MATTER: BookMatter[] = [
  { slug: "conclusion", title: "Conclusion", position: "back" },
  { slug: "financial-formulas-and-methodology", title: "Financial Formulas and Methodology", position: "back" },
  { slug: "acknowledgments", title: "Acknowledgments", position: "back" },
  { slug: "further-reading", title: "Further Reading", position: "back" },
  { slug: "revision-history", title: "Revision History", position: "back" },
];

export const PARTS: BookPart[] = [
  {
    number: 1,
    title: "The Occupancy Economy",
    chapters: [
      { slug: "the-occupancy-economy", title: "The Occupancy Economy", subject: "Defining the economic domain" },
      { slug: "the-business-of-capacity", title: "The Business of Capacity", subject: "Monetizing capacity over time" },
      { slug: "the-occupiable-unit", title: "The Occupiable Unit", subject: "Universal economic abstraction" },
      { slug: "the-economics-of-vacancy", title: "The Economics of Vacancy", subject: "Consequences of unused capacity" },
      { slug: "beyond-physical-occupancy", title: "Beyond Physical Occupancy", subject: "Economic occupancy" },
      { slug: "the-occupancy-equation", title: "The Occupancy Equation", subject: "Margin, Economic Occupancy and Capacity Yield" },
    ],
  },
  {
    number: 2,
    title: "The Economics of Occupancy",
    chapters: [
      { slug: "the-economics-of-demand", title: "The Economics of Demand", subject: "Demand generation and quality" },
      { slug: "cost-per-occupancy", title: "Cost Per Occupancy", subject: "Acquisition economics" },
      { slug: "time-to-occupancy", title: "Time to Occupancy", subject: "Value of faster monetization" },
      { slug: "pricing-and-yield", title: "Pricing and Yield", subject: "Balancing pricing and utilization" },
      { slug: "occupant-lifetime-value", title: "Occupant Lifetime Value", subject: "Long-term occupant economics" },
      { slug: "the-economics-of-retention", title: "The Economics of Retention", subject: "Renewal, churn and replacement costs" },
      { slug: "the-optimal-occupancy-curve", title: "The Optimal Occupancy Curve", subject: "Why maximum occupancy is not always optimal" },
    ],
  },
  {
    number: 3,
    title: "The Financial Architecture",
    chapters: [
      { slug: "the-occupancy-pnl", title: "The Occupancy P&L", subject: "Revenue, expenses, operating profit" },
      { slug: "the-occupancy-balance-sheet", title: "The Occupancy Balance Sheet", subject: "Assets, liabilities, invested capital" },
      { slug: "occupancy-and-cash-flow", title: "Occupancy and Cash Flow", subject: "Liquidity and working capital" },
      { slug: "net-operating-income", title: "Net Operating Income", subject: "Operating profitability" },
      { slug: "return-on-occupancy", title: "Return on Occupancy", subject: "Central financial framework" },
      { slug: "capital-productivity", title: "Capital Productivity", subject: "Returns from deployed capital" },
      { slug: "enterprise-value", title: "Enterprise Value", subject: "Translating performance into business value" },
    ],
  },
  {
    number: 4,
    title: "Intelligence and Outcomeering",
    chapters: [
      { slug: "from-dashboards-to-decisions", title: "From Dashboards to Decisions", subject: "Limits of retrospective analytics" },
      { slug: "the-financial-digital-twin", title: "The Financial Digital Twin", subject: "Living model of the business" },
      { slug: "occupancy-intelligence", title: "Occupancy Intelligence", subject: "Predictive and causal intelligence" },
      { slug: "the-economics-of-decisions", title: "The Economics of Decisions", subject: "Value of individual actions" },
      { slug: "the-agentic-enterprise", title: "The Agentic Enterprise", subject: "AI agents and financial objectives" },
      { slug: "the-occupancy-outcome-machine", title: "The Occupancy Outcome Machine", subject: "Closed-loop economic optimization" },
    ],
  },
  {
    number: 5,
    title: "Applications Across Industries",
    chapters: [
      { slug: "residential-real-estate", title: "Residential Real Estate", subject: "Multifamily and residential leasing" },
      { slug: "hospitality", title: "Hospitality", subject: "Rooms, nights, revenue management" },
      { slug: "commercial-real-estate", title: "Commercial Real Estate", subject: "Long-duration occupancy" },
      { slug: "self-storage", title: "Self-Storage", subject: "Inventory and pricing optimization" },
      { slug: "specialized-residential", title: "Specialized Residential", subject: "Senior living and student housing" },
      { slug: "flexible-spaces-and-infrastructure", title: "Flexible Spaces and Infrastructure", subject: "Coworking, parking, logistics and other capacity" },
    ],
  },
  {
    number: 6,
    title: "The Future of the Occupancy Economy",
    chapters: [
      { slug: "managing-for-outcomes", title: "Managing for Outcomes", subject: "New management philosophy" },
      { slug: "the-intelligent-asset-owner", title: "The Intelligent Asset Owner", subject: "Portfolio-level capital intelligence" },
      { slug: "building-an-occupancy-outcome-machine", title: "Building an Occupancy Outcome Machine", subject: "Implementation methodology" },
      { slug: "the-future-of-occupancy", title: "The Future of Occupancy", subject: "Emerging models and opportunities" },
    ],
  },
];

/** Chapters in reading order with their computed number (1-based). */
export const CHAPTERS = PARTS.flatMap((part) => part.chapters.map((ch) => ({ ...ch, part: part.number }))).map(
  (ch, i) => ({ ...ch, number: i + 1 }),
);

/** Every slug the book can contain, in reading order. */
export const BOOK_SLUGS: string[] = [
  ...FRONT_MATTER.map((m) => m.slug),
  ...CHAPTERS.map((c) => c.slug),
  ...BACK_MATTER.map((m) => m.slug),
];
