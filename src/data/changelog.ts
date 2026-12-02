/** Public changelog (brief §6 /changelog). Newest first. */
export interface ChangelogEntry {
  date: string;
  title: string;
  items: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "2026-12-02",
    title: "The Occupancy Economy, seven new industry guides and a press kit",
    items: [
      "The Occupancy Economy: the economy of businesses that sell time on capacity, with sourced U.S. figures and a map of every industry.",
      "Industry guides for marinas, parking, cold storage, flex industrial, manufactured housing, healthcare facilities and event venues, each with a worked example and a starting point in the Integrated ROO Simulator.",
      "Media and speaking: bios, portrait, book facts and talk topics.",
    ],
  },
  {
    date: "2026-12-02",
    title: "Integrated ROO Simulator",
    items: [
      "Integrated ROO Simulator: move pricing, vacancy, retention, time to re-occupy, concessions, collections, ancillary revenue, cost and capital levers and follow them through the income statement, cash flow and balance sheet to Return on Occupancy and asset value.",
      "Starting points for all eight industry guides, factor attribution for ROO, a lever-by-lever NOI bridge and shareable scenario links.",
      "Methodology 1.1.0 adds the simulator (§14) with no changes to existing formulas.",
    ],
  },
  {
    date: "2026-12-02",
    title: "ROO Maturity Assessment and new essays",
    items: [
      "ROO Maturity Assessment: eighteen questions across nine dimensions, with a published scoring method and three priorities.",
      "Insights: What Is Economic Occupancy?, How to Calculate the Cost of Vacancy, What Is the Optimal Occupancy Rate? and How Occupancy Affects Asset Value.",
    ],
  },
  {
    date: "2026-12-02",
    title: "Book edition 0.1: PDF and EPUB",
    items: [
      "The complete book is available to download as a 6 × 9 in PDF and an EPUB 3 e-book, generated from the online text.",
      "Resources page with the ROO framework overview (PDF) and the occupancy financial model (Excel, live formulas).",
    ],
  },
  {
    date: "2026-12-02",
    title: "The complete first edition draft",
    items: [
      "Part V, Applications Across Industries: Residential Real Estate, Hospitality, Commercial Real Estate, Self-Storage, Specialized Residential, Flexible Spaces and Infrastructure.",
      "Part VI, The Future of the Occupancy Economy: Managing for Outcomes, The Intelligent Asset Owner, Building an Occupancy Outcome Machine, The Future of Occupancy.",
      "Preface, Conclusion and the Financial Formulas and Methodology appendix. All 36 chapters are now published.",
    ],
  },
  {
    date: "2026-12-02",
    title: "Part IV: Intelligence and Outcomeering",
    items: [
      "Six new chapters: From Dashboards to Decisions, The Financial Digital Twin, Occupancy Intelligence, The Economics of Decisions, The Agentic Enterprise and The Occupancy Outcome Machine.",
    ],
  },
  {
    date: "2026-12-02",
    title: "Part III: The Financial Architecture",
    items: [
      "Seven new chapters: The Occupancy P&L, The Occupancy Balance Sheet, Occupancy and Cash Flow, Net Operating Income, Return on Occupancy, Capital Productivity and Enterprise Value.",
      "Industry guides for student housing, coworking and data centers.",
    ],
  },
  {
    date: "2026-12-02",
    title: "Insights, Part II chapters and discoverability",
    items: [
      "New chapters: The Economics of Demand, Time to Occupancy, Pricing and Yield, Occupant Lifetime Value. Part II is complete.",
      "Insights launched with the first essays.",
      "Share images for every page, new favicons and app icons.",
      "RSS feed, llms.txt, llms-full.txt and JSON exports of the framework, metrics and glossary.",
      "Author page with portrait, background and links.",
      "Contact page and email updates sign-up.",
    ],
  },
  {
    date: "2026-12-02",
    title: "Metrics library, industry guides and Part I",
    items: [
      "Metrics library: 22 metrics with formulas, examples and common mistakes.",
      "Industry guides: multifamily, hospitality, self-storage, commercial office and senior living.",
      "New chapters: The Business of Capacity, Beyond Physical Occupancy, Cost Per Occupancy, The Economics of Retention, The Optimal Occupancy Curve.",
    ],
  },
  {
    date: "2026-12-02",
    title: "Tools",
    items: [
      "Return on Occupancy calculator with Asset and Enterprise lenses.",
      "Optimal Occupancy Simulator, Retention and Lifetime Value, Capital Productivity, Cost of Vacancy, Cost Per Occupancy and Asset Value calculators.",
      "Site search.",
    ],
  },
  {
    date: "2026-12-02",
    title: "Launch",
    items: [
      "Return on Occupancy methodology 1.0: ROO = Margin × Economic Occupancy × Capacity Yield.",
      "The book goes live with the Introduction and the first chapters.",
      "Framework pages for the six dimensions of occupancy intelligence, and the glossary.",
    ],
  },
];
