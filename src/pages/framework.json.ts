import type { APIRoute } from "astro";
import { abs, FRAMEWORK_MANIFEST, siteContent } from "@/lib/content/exports";

export const GET: APIRoute = async () => {
  const c = await siteContent();
  return Response.json({
    ...FRAMEWORK_MANIFEST,
    methodologyVersion: c.methodologyVersion,
    pages: c.framework.map((e) => ({ id: e.id, title: e.data.title, kind: e.data.kind, objective: e.data.objective, url: abs(`/framework/${e.id}`) })),
    book: c.book.map((e) => ({ id: e.id, title: e.data.title, edition: e.data.edition, url: abs(`/book/${e.id}`), publishedAt: e.data.publishedAt })),
    tools: c.tools.map((t) => ({ id: t.id, title: t.title, url: t.url })),
  });
};
