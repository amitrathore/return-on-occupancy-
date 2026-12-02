/** Formal editions: dated snapshots of the living book (brief §9.5). */
export interface Edition {
  version: string;
  label: string;
  date: string;
  files: { format: "PDF" | "EPUB"; path: string; description: string }[];
}

export const CURRENT_EDITION: Edition = {
  version: "0.1",
  label: "First complete edition draft",
  date: "2026-12-02",
  files: [
    { format: "PDF", path: "/downloads/return-on-occupancy-v0.1.pdf", description: "6 × 9 in, for reading and printing" },
    { format: "EPUB", path: "/downloads/return-on-occupancy-v0.1.epub", description: "For e-readers (EPUB 3, with MathML formulas)" },
  ],
};
