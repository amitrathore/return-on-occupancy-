/**
 * Author profile. Source: costperlease.com/author (amitrathore/cost-per-lease),
 * plus Outcomeering from the Return on Occupancy brief.
 */
export const AUTHOR = {
  name: "Amit Rathore",
  role: "Cofounder and CTO, Leaser AI · Founder, Cost Per Lease",
  location: "San Francisco Bay Area",
  portrait: "/amit-rathore.jpg",
  portraitSmall: "/amit-rathore-400.jpg",
  short:
    "Engineer, entrepreneur and category builder working at the intersection of artificial intelligence, economic systems and occupied assets.",
  background: [
    {
      period: "Today",
      title: "Leaser AI and Cost Per Lease",
      copy: "Building Occupancy Intelligence for occupancy-driven businesses as cofounder and CTO of Leaser AI, while developing an open economic framework for the industry through Cost Per Lease.",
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
    { kind: "Commercial platform", title: "Leaser AI", copy: "Occupancy Intelligence that helps businesses observe, predict, decide, act and learn." },
  ],
  links: [
    { label: "LinkedIn", url: "https://linkedin.com/in/amitrathore" },
    { label: "Personal site", url: "https://amitrathore.com" },
    { label: "Cost Per Lease", url: "https://costperlease.com" },
    { label: "Leaser AI", url: "https://seekeragency.ai/" },
  ],
} as const;
