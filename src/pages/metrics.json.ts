import type { APIRoute } from "astro";
import { abs, siteContent } from "@/lib/content/exports";

export const GET: APIRoute = async () => {
  const c = await siteContent();
  return Response.json({
    methodologyVersion: c.methodologyVersion,
    metrics: c.metrics.map((e) => ({
      id: e.id,
      name: e.data.name,
      abbreviation: e.data.abbreviation ?? null,
      layer: e.data.layer,
      definition: e.data.description,
      formula: e.data.formulaText,
      formulaLatex: e.data.formula,
      unit: e.data.unit,
      inputs: e.data.inputs,
      url: abs(`/metrics/${e.id}`),
    })),
  });
};
