// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

export default defineConfig({
  site: "https://returnonoccupancy.com",
  output: "static",
  // Edition builds (scripts/build-editions.mjs) use a separate output directory.
  outDir: process.env.ROO_OUT_DIR || "dist",
  trailingSlash: "never",
  // Keep source whitespace: compression joins words to adjacent inline elements across line breaks.
  compressHTML: false,
  build: { format: "file" },
  markdown: {
    // Display math only ($$ … $$), so dollar amounts in prose are never parsed as math.
    remarkPlugins: [[remarkMath, { singleDollarTextMath: false }]],
    rehypePlugins: [
      [rehypeKatex, { output: "htmlAndMathml", throwOnError: true }],
      [
        rehypeAutolinkHeadings,
        {
          behavior: "append",
          test: ["h2", "h3"],
          properties: { className: ["heading-anchor"], ariaHidden: "true", tabIndex: -1 },
          content: { type: "text", value: "#" },
        },
      ],
    ],
  },
  integrations: [mdx(), react(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
