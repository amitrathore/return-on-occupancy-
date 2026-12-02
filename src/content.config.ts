/**
 * Content collections. Schemas live in src/lib/content/schemas.ts.
 * Git-backed Markdown/MDX is the canonical manuscript source (brief §24.1).
 */
import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { makeSchemas, type CollectionName, type RefFactory } from "@/lib/content/schemas";

const s = makeSchemas(((name: CollectionName) => reference(name)) as unknown as RefFactory);

const docs = (dir: string) => glob({ pattern: "**/[^_]*.{md,mdx}", base: `./src/content/${dir}` });
const data = (dir: string) => glob({ pattern: "**/[^_]*.{yaml,yml,json}", base: `./src/content/${dir}` });

export const collections = {
  book: defineCollection({ loader: docs("book"), schema: s.book }),
  framework: defineCollection({ loader: docs("framework"), schema: s.framework }),
  metrics: defineCollection({ loader: docs("metrics"), schema: s.metrics }),
  industries: defineCollection({ loader: docs("industries"), schema: s.industries }),
  glossary: defineCollection({ loader: docs("glossary"), schema: s.glossary }),
  insights: defineCollection({ loader: docs("insights"), schema: s.insights }),
  research: defineCollection({ loader: docs("research"), schema: s.research }),
  caseStudies: defineCollection({ loader: docs("case-studies"), schema: s.caseStudies }),
  resources: defineCollection({ loader: docs("resources"), schema: s.resources }),
  authors: defineCollection({ loader: data("authors"), schema: s.authors }),
  references: defineCollection({ loader: data("references"), schema: s.references }),
};
