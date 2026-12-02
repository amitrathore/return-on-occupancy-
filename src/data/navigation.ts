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
  { label: "Economy", href: "/economy", live: false },
  { label: "Industries", href: "/industries", live: false },
  { label: "Tools", href: "/tools", live: false },
  { label: "Insights", href: "/insights", live: false },
  { label: "Glossary", href: "/glossary", live: true },
  { label: "About", href: "/about", live: false },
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
      { label: "Return on Occupancy", href: "/framework/return-on-occupancy", live: true },
      { label: "Glossary", href: "/glossary", live: true },
    ],
  },
  {
    heading: "About",
    items: [
      { label: "About the project", href: "/about", live: false },
      { label: "Author", href: "/author", live: false },
      { label: "Contact", href: "/contact", live: false },
    ],
  },
  {
    heading: "Legal",
    items: [
      { label: "Privacy", href: "/privacy", live: false },
      { label: "Terms", href: "/terms", live: false },
      { label: "Disclaimer", href: "/disclaimer", live: true },
    ],
  },
];

export const live = (items: NavItem[]) => items.filter((i) => i.live);
