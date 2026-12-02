import type { APIRoute } from "astro";
import { abs, FRAMEWORK_MANIFEST, siteContent } from "@/lib/content/exports";

/** llms.txt: a concise, link-rich map of the site for language models. */
export const GET: APIRoute = async () => {
  const c = await siteContent();
  const list = (items: { title: string; url: string; note?: string | undefined }[]) =>
    items.map((i) => `- [${i.title}](${i.url})${i.note ? `: ${i.note}` : ""}`).join("\n");
  const body = `# Return on Occupancy

> ${FRAMEWORK_MANIFEST.definition} ${FRAMEWORK_MANIFEST.identity}. A book and financial management framework by Amit Rathore for every business that monetizes capacity over time: multifamily, hospitality, self-storage, commercial real estate, senior living, coworking, parking, data centers and more.

Methodology version ${c.methodologyVersion}. Full text: ${abs("/llms-full.txt")}. Machine-readable data: ${abs("/framework.json")}, ${abs("/metrics.json")}, ${abs("/glossary.json")}.

## The framework
${list(c.framework.map((e) => ({ title: e.data.title, url: abs(`/framework/${e.id}`), note: e.data.objective })))}

## The book
${list(c.book.map((e) => ({ title: e.data.title, url: abs(`/book/${e.id}`), note: e.data.description })))}

## Metrics
${list(c.metrics.map((e) => ({ title: e.data.abbreviation ? `${e.data.name} (${e.data.abbreviation})` : e.data.name, url: abs(`/metrics/${e.id}`), note: e.data.formulaText })))}

## Industry guides
${list(c.industries.map((e) => ({ title: e.data.name, url: abs(`/industries/${e.id}`), note: e.data.description })))}

## Tools
${list(c.tools.map((t) => ({ title: t.title, url: t.url, note: t.summary })))}
${c.insights.length ? `\n## Insights\n${list(c.insights.map((e) => ({ title: e.data.title, url: abs(`/insights/${e.id}`), note: e.data.description })))}\n` : ""}
## Optional
- [Glossary](${abs("/glossary")}): ${c.glossary.length} defined terms
- [About](${abs("/about")})
- [Author](${abs("/author")})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
