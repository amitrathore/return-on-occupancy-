import type { APIRoute } from "astro";
import { abs, FRAMEWORK_MANIFEST, siteContent } from "@/lib/content/exports";

/** llms-full.txt: the full published text of the framework, book, metrics and guides. */
export const GET: APIRoute = async () => {
  const c = await siteContent();
  const section = (title: string, url: string, body: string | undefined) => `\n\n---\n\n# ${title}\n\nSource: ${url}\n\n${(body ?? "").trim()}`;
  let out = `# Return on Occupancy: full text\n\n${FRAMEWORK_MANIFEST.definition}\n\n${FRAMEWORK_MANIFEST.identity}\n\nAuthor: Amit Rathore. Methodology version ${c.methodologyVersion}. Canonical site: ${abs("/")}`;
  for (const e of c.framework) out += section(`Framework: ${e.data.title}`, abs(`/framework/${e.id}`), e.body);
  for (const e of c.book) out += section(`Book: ${e.data.title}`, abs(`/book/${e.id}`), e.body);
  for (const e of c.metrics) out += section(`Metric: ${e.data.name}`, abs(`/metrics/${e.id}`), e.body);
  for (const e of c.industries) out += section(`Industry: ${e.data.name}`, abs(`/industries/${e.id}`), e.body);
  for (const e of c.insights) out += section(`Insight: ${e.data.title}`, abs(`/insights/${e.id}`), e.body);
  out += `\n\n---\n\n# Glossary\n\n${c.glossary.map((g) => `**${g.data.term}**${g.data.aliases.length ? ` (${g.data.aliases.join(", ")})` : ""}: ${g.data.definition}`).join("\n\n")}\n`;
  return new Response(out, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
