/**
 * Every page that gets its own share image, with the text shown on it.
 * Keys are URL paths without the leading slash ("index" for the homepage).
 */
import { getIncluded } from "@/lib/content/collections";
import { CHAPTERS, PARTS } from "@/data/book";
import { TOOLS, toolPath } from "@/data/tools";
import { TOOL_PAGES } from "@/data/tool-pages";
import { SITE_DESCRIPTIONS } from "@/data/site";
import { AUTHOR } from "@/data/author";

export interface OgEntry {
  eyebrow: string;
  title: string;
  subtitle?: string;
  seed: number;
  portrait?: string;
}

let cache: Promise<Map<string, OgEntry>> | null = null;

export function ogRegistry(): Promise<Map<string, OgEntry>> {
  cache ??= build();
  return cache;
}

let seed = 1;
const entry = (eyebrow: string, title: string, subtitle?: string): OgEntry => ({
  eyebrow,
  title,
  ...(subtitle ? { subtitle } : {}),
  seed: seed++,
});

async function build(): Promise<Map<string, OgEntry>> {
  const m = new Map<string, OgEntry>();
  m.set("index", entry("A new framework for the occupancy economy", "Return on Occupancy", "Engineering Financial Outcomes in the Occupancy Economy"));
  m.set("default", entry("Return on Occupancy", "From vacant capacity to compounding enterprise value"));

  for (const [path, d] of Object.entries(SITE_DESCRIPTIONS)) m.set(path, entry(d.eyebrow, d.title, d.og));
  m.set("author", { ...m.get("author")!, portrait: AUTHOR.portrait });

  for (const e of await getIncluded("book")) {
    const ch = CHAPTERS.find((c) => c.slug === e.id);
    const part = ch ? PARTS.find((p) => p.number === ch.part) : null;
    m.set(`book/${e.id}`, entry(ch && part ? `The book · Part ${part.number} · Chapter ${ch.number}` : "The book", e.data.title, e.data.description));
  }
  for (const e of await getIncluded("framework")) {
    m.set(`framework/${e.id}`, entry(e.data.kind === "dimension" ? "Occupancy intelligence" : "The framework", e.data.title, e.data.objective));
  }
  for (const e of await getIncluded("metrics")) {
    m.set(`metrics/${e.id}`, entry(`Metric${e.data.abbreviation ? ` · ${e.data.abbreviation}` : ""}`, e.data.name, e.data.formulaText));
  }
  for (const e of await getIncluded("industries")) {
    m.set(`industries/${e.id}`, entry("Industry guide", e.data.name, e.data.description));
  }
  for (const e of await getIncluded("glossary")) {
    m.set(`glossary/${e.id}`, entry("Glossary", e.data.term, e.data.definition));
  }
  for (const e of await getIncluded("insights")) {
    m.set(`insights/${e.id}`, entry("Insights", e.data.title, e.data.description));
  }
  for (const t of Object.values(TOOLS)) {
    if (t.status !== "available") continue;
    m.set(toolPath(t.id).slice(1), entry(TOOL_PAGES[t.id]?.eyebrow ?? "Tools", t.title, t.summary));
  }
  return m;
}
