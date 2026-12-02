// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://returnonoccupancy.com",
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [mdx(), react(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
