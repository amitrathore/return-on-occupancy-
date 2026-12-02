import { describe, expect, it } from "vitest";
import { DIMENSIONS, levelFor, scoreAssessment, TOTAL_QUESTIONS } from "@/lib/assessment";

const all = (n: number) => Object.fromEntries(DIMENSIONS.flatMap((d) => d.questions.map((q) => [q.id, n])));

describe("ROO maturity assessment", () => {
  it("has nine dimensions of two questions with five options each", () => {
    expect(DIMENSIONS).toHaveLength(9);
    expect(TOTAL_QUESTIONS).toBe(18);
    for (const d of DIMENSIONS) for (const q of d.questions) expect(q.options).toHaveLength(5);
    expect(new Set(DIMENSIONS.flatMap((d) => d.questions.map((q) => q.id))).size).toBe(18);
  });

  it("maps scores to the nearest level", () => {
    expect(levelFor(1).name).toBe("Reactive");
    expect(levelFor(1.49).name).toBe("Reactive");
    expect(levelFor(1.5).name).toBe("Measured");
    expect(levelFor(3.2).name).toBe("Connected");
    expect(levelFor(4.5).name).toBe("Outcome-driven");
  });

  it("scores uniform answers at that level", () => {
    for (const n of [1, 3, 5]) {
      const r = scoreAssessment(all(n));
      expect(r.overall).toBe(n);
      expect(r.level.level).toBe(n);
    }
  });

  it("averages dimensions and picks the three weakest as priorities", () => {
    const a = all(4);
    a["pricing-1"] = 1;
    a["pricing-2"] = 2; // pricing 1.5
    a["retention-1"] = 2;
    a["retention-2"] = 2; // retention 2
    a["capital-1"] = 3; // capital 3.5
    const r = scoreAssessment(a);
    expect(r.dimensions.find((d) => d.id === "pricing")!.score).toBe(1.5);
    expect(r.priorities.map((d) => d.id)).toEqual(["pricing", "retention", "capital"]);
    expect(r.overall).toBeCloseTo((1.5 + 2 + 3.5 + 4 * 6) / 9, 12);
  });

  it("breaks ties in listed order", () => {
    expect(scoreAssessment(all(3)).priorities.map((d) => d.id)).toEqual(["data", "demand", "pricing"]);
  });

  it("rejects missing or invalid answers", () => {
    const a = all(3);
    delete a["governance-2"];
    expect(() => scoreAssessment(a)).toThrow(/governance-2/);
    expect(() => scoreAssessment({ ...all(3), "data-1": 6 })).toThrow(/data-1/);
  });
});
