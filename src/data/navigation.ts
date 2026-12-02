/**
 * Site navigation. Only sections with published pages are listed (brief §6:
 * never put empty pages in public navigation). Flip `live` when a section ships.
 */

export interface NavItem {
  label: string;
  href: string;
  live: boolean;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Book", href: "/book", live: true },
  { label: "Framework", href: "/framework", live: true },
  { label: "Economy", href: "/economy", live: true },
  { label: "Industries", href: "/industries", live: true },
  { label: "Tools", href: "/tools", live: true },
  { label: "Insights", href: "/insights", live: true },
  { label: "Metrics", href: "/metrics", live: true },
  { label: "About", href: "/about", live: true },
];

export const FOOTER_GROUPS: { heading: string; items: NavItem[] }[] = [
  {
    heading: "The Book",
    items: [
      { label: "Overview and contents", href: "/book", live: true },
      { label: "Start reading", href: "/book/introduction", live: true },
    ],
  },
  {
    heading: "Framework",
    items: [
      { label: "Framework overview", href: "/framework", live: true },
      { label: "The Occupancy Economy", href: "/economy", live: true },
      { label: "Return on Occupancy", href: "/framework/return-on-occupancy", live: true },
      { label: "Metrics library", href: "/metrics", live: true },
      { label: "Glossary", href: "/glossary", live: true },
      { label: "Tools and calculators", href: "/tools", live: true },
      { label: "Resources and downloads", href: "/resources", live: true },
    ],
  },
  {
    heading: "About",
    items: [
      { label: "About the project", href: "/about", live: true },
      { label: "Author", href: "/author", live: true },
      { label: "Media and speaking", href: "/media", live: true },
      { label: "Contact", href: "/contact", live: true },
      { label: "Changelog", href: "/changelog", live: true },
      { label: "RSS", href: "/rss.xml", live: true },
    ],
  },
  {
    heading: "Legal",
    items: [
      { label: "Privacy", href: "/privacy", live: true },
      { label: "Terms", href: "/terms", live: true },
      { label: "Disclaimer", href: "/disclaimer", live: true },
    ],
  },
];

export const live = (items: NavItem[]) => items.filter((i) => i.live);
