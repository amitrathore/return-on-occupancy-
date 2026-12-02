/**
 * Author profile. Source: costperlease.com/author (amitrathore/cost-per-lease),
 * plus Outcomeering from the Return on Occupancy brief.
 */
export const AUTHOR = {
  name: "Amit Rathore",
  role: "Author, Return on Occupancy · Cofounder and CTO, Leaser AI",
  location: "San Francisco Bay Area",
  portrait: "/amit-rathore.jpg",
  portraitSmall: "/amit-rathore-400.jpg",
  short:
    "Author of Return on Occupancy and originator of the occupancy equation. Twenty-five years building AI and data systems, now devoted to the financial science of occupiable capacity.",
  background: [
    {
      period: "Today",
      title: "Leaser AI",
      copy: "Cofounder and CTO of Leaser AI, a stealth startup creating a frontier-level application ecosystem for the occupancy economy.",
    },
    {
      period: "Media",
      title: "Quintype",
      copy: "Founded a digital media platform spanning content management, distribution, engagement and monetization.",
    },
    {
      period: "Commerce",
      title: "Runa and Staples",
      copy: "Cofounded Runa, an AI-driven commerce optimization company later acquired by Staples, then served as VP of Global e-Commerce.",
    },
    {
      period: "Writing",
      title: "Clojure in Action",
      copy: "Authored one of the earliest books on Clojure, grounded in experience building large-scale production systems.",
    },
  ],
  work: [
    { kind: "Open initiative", title: "Cost Per Lease", copy: "Metrics, methods, benchmarks and language of profitable occupancy in multifamily." },
    { kind: "Discipline", title: "Outcomeering", copy: "Designing systems that produce measurable outcomes." },
    { kind: "Company", title: "Leaser AI", copy: "A stealth startup creating a frontier-level application ecosystem for the occupancy economy." },
  ],
  links: [
    { label: "LinkedIn", url: "https://linkedin.com/in/amitrathore" },
    { label: "Personal site", url: "https://amitrathore.com" },
    { label: "Cost Per Lease", url: "https://costperlease.com" },
    { label: "Leaser AI", url: "https://seekeragency.ai/" },
  ],
} as const;
