/**
 * Social share image renderer (Open Graph / Twitter, 1200×630).
 * Uses satori (layout → SVG) and resvg (SVG → PNG) at build time.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { MARK_GRID, transformationGrid, type CellState, type Grid } from "@/lib/brand/grid";

const require = createRequire(import.meta.url);
const font = (pkg: string, file: string) => readFileSync(require.resolve(`${pkg}/files/${file}`));

const FONTS = [
  { name: "Serif", data: font("@fontsource/source-serif-4", "source-serif-4-latin-700-normal.woff"), weight: 700 as const, style: "normal" as const },
  { name: "Sans", data: font("@fontsource/inter", "inter-latin-400-normal.woff"), weight: 400 as const, style: "normal" as const },
  { name: "Sans", data: font("@fontsource/inter", "inter-latin-600-normal.woff"), weight: 600 as const, style: "normal" as const },
  { name: "Sans", data: font("@fontsource/inter", "inter-latin-700-normal.woff"), weight: 700 as const, style: "normal" as const },
];

const C = {
  bg: "#102b2b",
  bgDeep: "#0b1f1f",
  ivory: "#f5f2e9",
  sage: "#b5d8c6",
  muted: "#a8bdb6",
  occupied: "#4f7f75",
  vacant: "#6b8f86",
  gold: "#b08a50",
};

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
  type,
  props: { style, children: children.length === 1 ? children[0] : children },
});

function cell(state: CellState, size: number, radius: number): Node {
  if (state === "vacant") {
    return h("div", { width: size, height: size, borderRadius: radius, border: `${Math.max(2, size / 14)}px solid ${C.vacant}` });
  }
  return h("div", { width: size, height: size, borderRadius: radius, backgroundColor: state === "occupied" ? C.occupied : C.sage });
}

function gridNode(grid: Grid, size: number, gap: number, radius: number, opacity = 1): Node {
  return h(
    "div",
    { display: "flex", flexDirection: "column", gap, opacity },
    ...grid.map((row) => h("div", { display: "flex", gap }, ...row.map((s) => cell(s, size, radius)))),
  );
}

export interface OgInput {
  eyebrow: string;
  title: string;
  subtitle?: string | undefined;
  /** Seed for the grid so each page's image differs subtly. */
  seed?: number;
  /** Optional portrait (path under /public) shown in place of the grid. */
  portrait?: string | undefined;
}

function titleSize(title: string): number {
  const n = title.length;
  if (n <= 18) return 92;
  if (n <= 30) return 78;
  if (n <= 48) return 64;
  return 54;
}

function clamp(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

export async function renderOgPng(input: OgInput): Promise<Buffer> {
  const grid = transformationGrid({ cols: 6, rows: 8, seed: input.seed ?? 7, vacancy: 0.12, productiveRows: 3 });
  const tree = h(
    "div",
    {
      width: 1200,
      height: 630,
      display: "flex",
      backgroundColor: C.bg,
      backgroundImage: `linear-gradient(135deg, ${C.bg} 0%, ${C.bg} 55%, ${C.bgDeep} 100%)`,
      fontFamily: "Sans",
      color: C.ivory,
      position: "relative",
    },
    // Left: text
    h(
      "div",
      { display: "flex", flexDirection: "column", width: 790, padding: "64px 0 56px 72px", height: "100%" },
      h(
        "div",
        { display: "flex", alignItems: "center", gap: 16 },
        gridNode(MARK_GRID, 12, 3, 2),
        h("div", { fontSize: 24, fontWeight: 600, color: C.ivory, letterSpacing: 0.2 }, "Return on Occupancy"),
      ),
      h(
        "div",
        { display: "flex", flexDirection: "column", marginTop: "auto", marginBottom: "auto" },
        h("div", { fontSize: 20, fontWeight: 700, color: C.sage, letterSpacing: 4, textTransform: "uppercase" }, clamp(input.eyebrow, 48)),
        h(
          "div",
          { fontFamily: "Serif", fontSize: titleSize(input.title), lineHeight: 1.04, marginTop: 18, color: C.ivory, letterSpacing: -1 },
          clamp(input.title, 72),
        ),
        ...(input.subtitle
          ? [h("div", { fontSize: 28, lineHeight: 1.35, marginTop: 22, color: C.muted, maxWidth: 680 }, clamp(input.subtitle, 120))]
          : []),
      ),
      h(
        "div",
        { display: "flex", alignItems: "center", gap: 18 },
        h("div", { width: 56, height: 3, backgroundColor: C.gold }),
        h("div", { fontSize: 22, fontWeight: 600, color: C.ivory }, "returnonoccupancy.com"),
      ),
    ),
    // Right: portrait or occupancy grid
    input.portrait
      ? h(
          "div",
          { display: "flex", flexGrow: 1, alignItems: "center", justifyContent: "center", borderLeft: `1px solid rgba(181,216,198,0.14)` },
          {
            type: "img",
            props: {
              src: `data:image/jpeg;base64,${readFileSync(join(process.cwd(), "public", input.portrait)).toString("base64")}`,
              width: 300,
              height: 300,
              style: { width: 300, height: 300, borderRadius: 24, border: `3px solid ${C.sage}`, objectFit: "cover" },
            },
          },
        )
      : h(
      "div",
      {
        display: "flex",
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "center",
        borderLeft: `1px solid rgba(181,216,198,0.14)`,
      },
      gridNode(grid, 40, 12, 6),
      ),
  );

  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts: FONTS });
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

/** Rasterize an SVG string (favicons and icons). */
export function svgToPng(svg: string, size: number): Buffer {
  return new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
}
