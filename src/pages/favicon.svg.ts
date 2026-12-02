import type { APIRoute } from "astro";
import { gridSvg, MARK_GRID, ON_DARK_COLORS } from "@/lib/brand/grid";

/** Favicon generated from the same grid definition as the logo mark. */
export const GET: APIRoute = () =>
  new Response(
    gridSvg(MARK_GRID, {
      cell: 10,
      gap: 2.5,
      radius: 1.6,
      padding: 6,
      background: "#102b2b",
      colors: ON_DARK_COLORS,
      title: "Return on Occupancy",
    }),
    { headers: { "Content-Type": "image/svg+xml" } },
  );
