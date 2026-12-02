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
      period: "2019 – 2024",
      title: "AwakeVC, Awake Market and Shoptype",
      copy: "Founded the venture studio AwakeVC in 2019. Awake Market (2020) and its spin-out Shoptype (2024) tackled commerce attribution: recognizing the contributions behind an outcome and letting value reach those who helped create it.",
    },
    {
      period: "2014",
      title: "Quintype",
      copy: "Founded a software platform for digital media spanning content management, distribution, engagement and monetization.",
    },
    {
      period: "2013",
      title: "Staples",
      copy: "VP of Global e-Commerce after the acquisition of Runa, helping grow a $30 billion business across online and offline, B2B and B2C channels.",
    },
    {
      period: "2008",
      title: "Runa",
      copy: "Cofounded Runa, a large-scale ensemble AI system that optimized personalized pricing, merchandising and conversion for e-commerce. Acquired by Staples in 2013.",
    },
  ],
  books: [
    { title: "Clojure in Action", detail: "2011. Second edition with Francis Avila, 2015; Chinese edition, 2018. One of the earliest books on Clojure, based on the first large-scale production system built in the language." },
    { title: "Mind of Agents", detail: "On people and AI agents sharing context and working together." },
    { title: "Book of Agents", detail: "On the systems that let people and AI agents build together." },
  ],
  patents:
    "Named inventor on US patents in commerce attribution, including influencer-driven commerce attribution (granted 2024), and in automated, data-driven targeting of information to customers.",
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
