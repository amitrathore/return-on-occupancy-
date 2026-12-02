import type { APIRoute } from "astro";
import { iconSvg } from "@/lib/brand/icons";
import { svgToPng } from "@/lib/og/render";

export const GET: APIRoute = () => new Response(new Uint8Array(svgToPng(iconSvg({ rounded: false, paddingRatio: 0.55 }), 512)), { headers: { "Content-Type": "image/png" } });
