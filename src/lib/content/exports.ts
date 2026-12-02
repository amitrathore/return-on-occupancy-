/** Shared data for machine-readable exports (llms.txt, JSON manifests, RSS). */
import { getIncluded } from "./collections";
import { CHAPTERS } from "@/data/book";
import { TOOLS, toolPath } from "@/data/tools";
import { METHODOLOGY_VERSION } from "@/lib/finance";

export const SITE = "https://returnonoccupancy.com";
export const abs = (path: string) => `${SITE}${path}`;

export async function siteContent() {
  const [book, framework, metrics, industries, glossary, insights] = await Promise.all([
    getIncluded("book"),
    getIncluded("framework"),
    getIncluded("metrics"),
    getIncluded("industries"),
    getIncluded("glossary"),
    getIncluded("insights"),
  ]);
  const order = (id: string) => {
    const i = CHAPTERS.findIndex((c) => c.slug === id);
    return id === "preface" ? -2 : id === "introduction" ? -1 : i === -1 ? 999 : i;
  };
  return {
    book: book.sort((a, b) => order(a.id) - order(b.id)),
    framework: framework.sort((a, b) => a.data.order - b.data.order),
    metrics: metrics.sort((a, b) => a.data.name.localeCompare(b.data.name)),
    industries: industries.sort((a, b) => a.data.order - b.data.order),
    glossary: glossary.sort((a, b) => a.data.term.localeCompare(b.data.term)),
    insights: insights.sort((a, b) => (b.data.publishedAt?.getTime() ?? 0) - (a.data.publishedAt?.getTime() ?? 0)),
    tools: Object.values(TOOLS).filter((t) => t.status === "available").map((t) => ({ ...t, url: abs(toolPath(t.id)) })),
    methodologyVersion: METHODOLOGY_VERSION,
  };
}

export const FRAMEWORK_MANIFEST = {
  name: "Return on Occupancy",
  abbreviation: "ROO",
  canonicalUrl: SITE,
  author: "Amit Rathore",
  type: "financial-management-framework",
  economicDomain: "The Occupancy Economy",
  language: "en",
  definition:
    "Return on Occupancy measures the financial productivity of capacity committed to an occupancy-driven business: return divided by average invested capital.",
  identity: "ROO = Margin × Economic Occupancy × Capacity Yield",
  factors: {
    margin: "Return ÷ realized revenue",
    economicOccupancy: "Realized occupancy revenue ÷ potential revenue at the business's own asking rate",
    capacityYield: "Potential revenue ÷ average invested capital",
  },
  lenses: {
    asset: "NOI ÷ gross undepreciated cost basis (default)",
    enterprise: "NOPAT ÷ net operating invested capital",
  },
  coreDimensions: [
    "Demand Intelligence",
    "Occupancy Intelligence",
    "Revenue Intelligence",
    "Retention Intelligence",
    "Financial Intelligence",
    "Capital Intelligence",
  ],
};
