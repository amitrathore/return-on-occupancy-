import type { APIRoute } from "astro";
import { abs, siteContent } from "@/lib/content/exports";

export const GET: APIRoute = async () => {
  const c = await siteContent();
  return Response.json({
    terms: c.glossary.map((e) => ({ id: e.id, term: e.data.term, aliases: e.data.aliases, definition: e.data.definition, url: abs(`/glossary/${e.id}`) })),
  });
};
