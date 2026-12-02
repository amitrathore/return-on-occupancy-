import type { APIRoute, GetStaticPaths } from "astro";
import { ogRegistry, type OgEntry } from "@/lib/og/registry";
import { renderOgPng } from "@/lib/og/render";

/** One 1200×630 share image per page (see src/lib/og/registry.ts). */
export const getStaticPaths: GetStaticPaths = async () => {
  const registry = await ogRegistry();
  return [...registry.entries()].map(([path, entry]) => ({ params: { path }, props: { entry } }));
};

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOgPng(props["entry"] as OgEntry);
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
