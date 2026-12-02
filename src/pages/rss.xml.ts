import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { siteContent } from "@/lib/content/exports";
import { HOME_DESCRIPTION } from "@/data/site";

/** RSS feed of new chapters and insights. */
export const GET: APIRoute = async (context) => {
  const c = await siteContent();
  const items = [
    ...c.insights.map((e) => ({ title: e.data.title, description: e.data.description, link: `/insights/${e.id}`, pubDate: e.data.publishedAt!, categories: ["Insights"] })),
    ...c.book.map((e) => ({ title: e.data.title, description: e.data.description, link: `/book/${e.id}`, pubDate: e.data.publishedAt!, categories: ["Book"] })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
  return rss({
    title: "Return on Occupancy",
    description: HOME_DESCRIPTION,
    site: context.site!,
    items,
    customData: "<language>en-us</language>",
  });
};
