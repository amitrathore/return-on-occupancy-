/**
 * The occupancy grid: Return on Occupancy's visual signature (brief §7.5, §7.7).
 *
 * Each cell is one unit of capacity:
 *   - vacant: unused capacity (outlined, empty)
 *   - occupied: capacity in use (evergreen)
 *   - productive: capacity turned into financial value (sage)
 *
 * Generation is deterministic (seeded), so the same props always render the
 * same grid: on the server, in favicons and in share images.
 */

export type CellState = "vacant" | "occupied" | "productive";
export type Grid = CellState[][];

/** Small deterministic PRNG (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface TransformationGridOptions {
  cols: number;
  rows: number;
  /** Share of cells left vacant, spread across the grid. Default 0.12. */
  vacancy?: number;
  /** Number of bottom rows shown as productive capacity. Default: about 40% of rows. */
  productiveRows?: number;
  seed?: number;
}

/**
 * The brand "transformation" grid used on the cover and hero: occupied capacity
 * above, becoming productive capacity below, with scattered vacancy.
 * Vacancy thins out in the productive rows, so the grid reads as improving downward.
 */
export function transformationGrid(opts: TransformationGridOptions): Grid {
  const { cols, rows } = opts;
  const vacancy = opts.vacancy ?? 0.12;
  const productiveRows = opts.productiveRows ?? Math.round(rows * 0.4);
  const rand = seededRandom(opts.seed ?? 7);
  const grid: Grid = [];
  for (let r = 0; r < rows; r++) {
    const productive = r >= rows - productiveRows;
    const rowVacancy = productive ? vacancy * 0.5 : vacancy;
    const row: CellState[] = [];
    for (let c = 0; c < cols; c++) {
      row.push(rand() < rowVacancy ? "vacant" : productive ? "productive" : "occupied");
    }
    grid.push(row);
  }
  return grid;
}

export interface OccupancyGridOptions {
  cols: number;
  rows: number;
  /** Exact share of cells occupied, 0..1. Rounded to the nearest whole cell. */
  occupancy: number;
  /** How occupied cells are placed. "fill" is row-major; "scatter" is seeded random. */
  layout?: "fill" | "scatter";
  /** Render occupied cells as productive (sage) instead of occupied (evergreen). */
  state?: Exclude<CellState, "vacant">;
  seed?: number;
}

/**
 * A data-accurate grid: exactly round(occupancy × cells) occupied cells.
 * Used in explanations where the picture must match the number.
 */
export function occupancyGrid(opts: OccupancyGridOptions): Grid {
  const total = opts.cols * opts.rows;
  const occupiedCount = Math.round(Math.min(1, Math.max(0, opts.occupancy)) * total);
  const filled = opts.state ?? "occupied";
  const order = Array.from({ length: total }, (_, i) => i);
  if ((opts.layout ?? "scatter") === "scatter") {
    const rand = seededRandom(opts.seed ?? 11);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
  }
  const occupiedSet = new Set(order.slice(0, occupiedCount));
  return Array.from({ length: opts.rows }, (_, r) =>
    Array.from({ length: opts.cols }, (_, c) => (occupiedSet.has(r * opts.cols + c) ? filled : "vacant")),
  );
}

/** The 3×3 monogram mark: capacity in use, one vacancy, and a productive base row. */
export const MARK_GRID: Grid = [
  ["occupied", "occupied", "vacant"],
  ["occupied", "occupied", "occupied"],
  ["productive", "productive", "productive"],
];

export interface GridColors {
  occupied: string;
  productive: string;
  vacantStroke: string;
  vacantFill?: string;
}

/** CSS-variable colors that follow the light/dark theme. */
export const THEME_COLORS: GridColors = {
  occupied: "var(--grid-occupied)",
  productive: "var(--grid-productive)",
  vacantStroke: "var(--grid-vacant-stroke)",
  vacantFill: "none",
};

/** Fixed colors for standalone files (favicon, share images) where CSS variables are unavailable. */
export const ON_DARK_COLORS: GridColors = {
  occupied: "#4f7f75",
  productive: "#b5d8c6",
  vacantStroke: "#6b8f86",
  vacantFill: "#102b2b",
};

export interface GridSvgOptions {
  cell?: number;
  gap?: number;
  radius?: number;
  colors?: GridColors;
}

export interface GridGeometry {
  width: number;
  height: number;
  cells: { x: number; y: number; size: number; state: CellState }[];
}

/** Position every cell. Shared by the Astro component and the string renderer. */
export function gridGeometry(grid: Grid, opts: GridSvgOptions = {}): GridGeometry {
  const cell = opts.cell ?? 10;
  const gap = opts.gap ?? 2;
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const cells = grid.flatMap((row, r) =>
    row.map((state, c) => ({ x: c * (cell + gap), y: r * (cell + gap), size: cell, state })),
  );
  return {
    width: cols * cell + Math.max(0, cols - 1) * gap,
    height: rows * cell + Math.max(0, rows - 1) * gap,
    cells,
  };
}

/** Render the cells of a grid as SVG <rect> markup (no outer <svg>). */
export function gridRects(grid: Grid, opts: GridSvgOptions = {}, offset = { x: 0, y: 0 }): string {
  const colors = opts.colors ?? THEME_COLORS;
  const radius = opts.radius ?? 1.5;
  const { cells } = gridGeometry(grid, opts);
  return cells
    .map(({ x, y, size, state }) => {
      const px = x + offset.x;
      const py = y + offset.y;
      if (state === "vacant") {
        // Inset the stroke so outlined cells have the same footprint as filled ones.
        const sw = Math.max(1, size / 12);
        return `<rect x="${px + sw / 2}" y="${py + sw / 2}" width="${size - sw}" height="${size - sw}" rx="${radius}" fill="${colors.vacantFill ?? "none"}" stroke="${colors.vacantStroke}" stroke-width="${sw}"/>`;
      }
      const fill = state === "occupied" ? colors.occupied : colors.productive;
      return `<rect x="${px}" y="${py}" width="${size}" height="${size}" rx="${radius}" fill="${fill}"/>`;
    })
    .join("");
}

/** Standalone SVG document for a grid (used for favicon and share images). */
export function gridSvg(grid: Grid, opts: GridSvgOptions & { padding?: number; background?: string; title?: string } = {}): string {
  const pad = opts.padding ?? 0;
  const { width, height } = gridGeometry(grid, opts);
  const w = width + pad * 2;
  const h = height + pad * 2;
  const bg = opts.background
    ? `<rect width="${w}" height="${h}" rx="${Math.round(w * 0.18)}" fill="${opts.background}"/>`
    : "";
  const title = opts.title ? `<title>${escapeXml(opts.title)}</title>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${title}${bg}${gridRects(grid, opts, { x: pad, y: pad })}</svg>`;
}

/** Share of cells in each state, e.g. for accessible descriptions. */
export function gridSummary(grid: Grid): Record<CellState, number> & { total: number } {
  const counts = { vacant: 0, occupied: 0, productive: 0, total: 0 };
  for (const row of grid) for (const s of row) {
    counts[s]++;
    counts.total++;
  }
  return counts;
}

function escapeXml(s: string): string {
  return s.replace(/[<>&"']/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[ch]!);
}
