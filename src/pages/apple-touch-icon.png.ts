import type { APIRoute } from "astro";
import { iconSvg } from "@/lib/brand/icons";
import { svgToPng } from "@/lib/og/render";

export const GET: APIRoute = () => new Response(new Uint8Array(svgToPng(iconSvg({ rounded: false }), 180)), { headers: { "Content-Type": "image/png" } });
