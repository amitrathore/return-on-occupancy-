/**
 * Joins the book structure (src/data/book.ts) with published content entries.
 */
import type { CollectionEntry } from "astro:content";
import { BACK_MATTER, CHAPTERS, FRONT_MATTER, PARTS } from "@/data/book";
import { entryIsPublic, getIncluded } from "./collections";

export type BookEntry = CollectionEntry<"book">;

export interface TocItem {
  slug: string;
  title: string;
  /** "Chapter 3", "Preface", ... */
  label: string;
  number: number | null;
  part: number | null;
  entry: BookEntry | null;
  /** True when included in this build. False items are shown as forthcoming, unlinked. */
  available: boolean;
  /** Included only because this is a preview build. */
  draft: boolean;
  minutes: number | null;
}

const WORDS_PER_MINUTE = 230;

/** Estimated reading time from the actual content (brief §9.3). */
export function readingMinutes(body: string | undefined): number {
  if (!body) return 0;
  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`[\]()|-]/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export async function getBookToc(): Promise<TocItem[]> {
  const entries = await getIncluded("book");
  const byId = new Map(entries.map((e) => [e.id, e]));
  const item = (slug: string, title: string, label: string, number: number | null, part: number | null): TocItem => {
    const entry = byId.get(slug) ?? null;
    return {
      slug,
      title: entry?.data.title ?? title,
      label,
      number,
      part,
      entry,
      available: entry !== null,
      draft: entry !== null && !entryIsPublic("book", entry.data),
      minutes: entry ? readingMinutes(entry.body) : null,
    };
  };
  return [
    ...FRONT_MATTER.map((m) => item(m.slug, m.title, m.title, null, null)),
    ...CHAPTERS.map((c) => item(c.slug, c.title, `Chapter ${c.number}`, c.number, c.part)),
    ...BACK_MATTER.map((m) => item(m.slug, m.title, m.title, null, null)),
  ];
}

export { PARTS };
