import type { APIRoute } from "astro";
import { iconSvg, pngsToIco } from "@/lib/brand/icons";
import { svgToPng } from "@/lib/og/render";

/** Legacy favicon.ico with 16, 32 and 48 px PNG entries. */
export const GET: APIRoute = () => {
  const svg = iconSvg({ rounded: true, paddingRatio: 0.18 });
  const ico = pngsToIco([16, 32, 48].map((size) => ({ size, png: new Uint8Array(svgToPng(svg, size)) })));
  return new Response(ico as Uint8Array<ArrayBuffer>, { headers: { "Content-Type": "image/x-icon" } });
};
