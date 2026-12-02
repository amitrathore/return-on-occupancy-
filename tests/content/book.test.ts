import { describe, expect, it } from "vitest";
import { BOOK_SLUGS, CHAPTERS, PARTS } from "@/data/book";

describe("book structure", () => {
  it("has six parts and 36 chapters", () => {
    expect(PARTS).toHaveLength(6);
    expect(CHAPTERS).toHaveLength(36);
    expect(CHAPTERS.at(-1)!.number).toBe(36);
  });

  it("uses unique, human-readable slugs without chapter numbers", () => {
    expect(new Set(BOOK_SLUGS).size).toBe(BOOK_SLUGS.length);
    for (const slug of BOOK_SLUGS) {
      expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
    }
  });

  it("places The Occupancy Equation at chapter 6", () => {
    expect(CHAPTERS.find((c) => c.slug === "the-occupancy-equation")!.number).toBe(6);
  });
});
