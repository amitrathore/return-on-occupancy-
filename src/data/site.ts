/**
 * Titles, meta descriptions and share-image text for top-level pages.
 * Descriptions are written for search results and social cards (≤ 160 characters).
 */
export interface SitePage {
  eyebrow: string;
  title: string;
  /** Meta description. */
  description: string;
  /** Subtitle on the share image. */
  og: string;
}

export const HOME_DESCRIPTION =
  "The financial framework for every business that monetizes capacity. Read the book free, master the occupancy equation and put it to work.";

export const SITE_DESCRIPTIONS: Record<string, SitePage> = {
  book: {
    eyebrow: "The book · Free to read",
    title: "Return on Occupancy",
    description:
      "Return on Occupancy by Amit Rathore: how occupancy drives revenue, profit, cash flow and enterprise value. Read the living book free, chapter by chapter.",
    og: "Engineering Financial Outcomes in the Occupancy Economy",
  },
  framework: {
    eyebrow: "The framework",
    title: "Margin × Economic Occupancy × Capacity Yield",
    description:
      "One equation connects occupancy to return on capital. Explore the Return on Occupancy framework and the six dimensions of occupancy intelligence.",
    og: "The occupancy equation and six dimensions of occupancy intelligence",
  },
  metrics: {
    eyebrow: "Metrics library",
    title: "The metrics of the Occupancy Economy",
    description:
      "Precise definitions for 22 occupancy and financial metrics, from Physical Occupancy to ROO, ROIC and cap rate, with formulas, examples and pitfalls.",
    og: "Formulas, inputs, worked examples and common mistakes",
  },
  industries: {
    eyebrow: "The Occupancy Economy",
    title: "Different industries. Shared economic principles.",
    description:
      "How Return on Occupancy applies to multifamily, hospitality, self-storage, offices, senior living and every business built on capacity.",
    og: "Industry guides with worked Return on Occupancy examples",
  },
  tools: {
    eyebrow: "Tools and calculators",
    title: "Put the occupancy equation to work",
    description:
      "Free calculators for ROO, optimal occupancy, vacancy, acquisition, retention, asset value and capital productivity, plus a ROO maturity assessment.",
    og: "Free calculators and a maturity assessment. Nothing leaves your browser.",
  },
  glossary: {
    eyebrow: "Glossary",
    title: "The language of occupancy economics",
    description:
      "Clear, standalone definitions of the terms behind Return on Occupancy: economic occupancy, capacity yield, unit-time, NOI and more.",
    og: "Definitions for owners, investors and operators",
  },
  insights: {
    eyebrow: "Insights",
    title: "Ideas on the economics of occupancy",
    description:
      "Essays and analysis on occupancy economics, financial intelligence, pricing, retention and capital, from the author of Return on Occupancy.",
    og: "Essays and analysis from the author of Return on Occupancy",
  },
  about: {
    eyebrow: "About",
    title: "A new financial discipline for occupiable capacity",
    description:
      "Why Return on Occupancy exists: a rigorous, open framework for owners, investors and operators who want to engineer the economics of occupancy.",
    og: "The mission and principles behind Return on Occupancy",
  },
  author: {
    eyebrow: "The author",
    title: "Amit Rathore",
    description:
      "Amit Rathore is the author of Return on Occupancy and creator of the occupancy equation, with 25 years building systems that turn data into decisions.",
    og: "Author of Return on Occupancy · Originator of the occupancy equation"
  },
  economy: {
    eyebrow: "The Occupancy Economy",
    title: "Every business that sells time on capacity",
    description:
      "The Occupancy Economy: housing, hotels, offices, storage, senior living, data centers and more, sized with sourced figures and joined by one equation.",
    og: "Housing, hotels, offices, storage, data centers and more",
  },
  media: {
    eyebrow: "Media and speaking",
    title: "Press kit and talks",
    description:
      "Press kit for Return on Occupancy and Amit Rathore: short and long bios, portrait, book facts, talk topics and how to arrange an interview or keynote.",
    og: "Bios, portrait, book facts and talk topics",
  },
  changelog: {
    eyebrow: "Changelog",
    title: "What's new in Return on Occupancy",
    description: "Every new chapter, tool, metric and methodology revision to Return on Occupancy, dated.",
    og: "New chapters, tools, metrics and methodology revisions",
  },
  contact: {
    eyebrow: "Contact",
    title: "Get in touch",
    description: "Contact Return on Occupancy about the book, the methodology, research collaboration, industry contributions, speaking or media.",
    og: "The book, methodology, research, speaking and media",
  },
  resources: {
    eyebrow: "Resources",
    title: "The book, the framework and a working model",
    description: "Download the Return on Occupancy book as PDF or EPUB, the framework overview and the occupancy financial model. Free, no sign-up.",
    og: "Book PDF and EPUB, framework overview and Excel model",
  },
  search: {
    eyebrow: "Search",
    title: "Search Return on Occupancy",
    description: "Search the book, framework, metrics, industry guides, glossary and tools.",
    og: "The book, framework, metrics, guides and tools",
  },
};
