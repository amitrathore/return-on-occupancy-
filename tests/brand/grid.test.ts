import { describe, expect, it } from "vitest";
import { gridGeometry, gridSummary, gridSvg, MARK_GRID, occupancyGrid, transformationGrid } from "@/lib/brand/grid";

describe("occupancy grid", () => {
  it("is deterministic for a given seed", () => {
    expect(transformationGrid({ cols: 22, rows: 5, seed: 3 })).toEqual(transformationGrid({ cols: 22, rows: 5, seed: 3 }));
  });

  it("renders exact occupancy for data-accurate grids", () => {
    const g = occupancyGrid({ cols: 10, rows: 10, occupancy: 0.94 });
    expect(gridSummary(g)).toMatchObject({ occupied: 94, vacant: 6, total: 100 });
  });

  it("puts productive cells only in the bottom rows", () => {
    const g = transformationGrid({ cols: 20, rows: 5, productiveRows: 2 });
    expect(g.slice(0, 3).flat()).not.toContain("productive");
    expect(g.slice(3).flat()).not.toContain("occupied");
  });

  it("computes geometry and a standalone SVG", () => {
    expect(gridGeometry(MARK_GRID, { cell: 10, gap: 2 })).toMatchObject({ width: 34, height: 34 });
    const svg = gridSvg(MARK_GRID, { title: "R&O" });
    expect(svg).toMatch(/^<svg xmlns/);
    expect(svg).toContain("<title>R&amp;O</title>");
    expect(svg.match(/<rect/g)).toHaveLength(9);
  });
});
