/** App icon and favicon artwork, generated from the logo mark. */
import { gridRects, gridGeometry, MARK_GRID, ON_DARK_COLORS } from "./grid";

/**
 * Square icon: evergreen tile with the 3×3 mark centred.
 * `rounded` adds the brand corner radius (favicon); platforms that mask icons
 * themselves (iOS, Android adaptive) get a square tile.
 */
export function iconSvg(opts: { rounded: boolean; paddingRatio?: number }): string {
  const cell = 10;
  const gap = 2.5;
  const { width } = gridGeometry(MARK_GRID, { cell, gap });
  const pad = width * (opts.paddingRatio ?? 0.28);
  const size = width + pad * 2;
  const rx = opts.rounded ? size * 0.2 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${rx}" fill="#102b2b"/>${gridRects(MARK_GRID, { cell, gap, radius: 1.8, colors: ON_DARK_COLORS }, { x: pad, y: pad })}</svg>`;
}

/** Pack PNG images into a .ico container (PNG-compressed entries). */
export function pngsToIco(images: { size: number; png: Uint8Array }[]): Uint8Array<ArrayBuffer> {
  const header = 6 + images.length * 16;
  const total = header + images.reduce((n, i) => n + i.png.length, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true);
  view.setUint16(4, images.length, true);
  let offset = header;
  images.forEach((img, i) => {
    const e = 6 + i * 16;
    out[e] = img.size >= 256 ? 0 : img.size;
    out[e + 1] = img.size >= 256 ? 0 : img.size;
    view.setUint16(e + 4, 1, true);
    view.setUint16(e + 6, 32, true);
    view.setUint32(e + 8, img.png.length, true);
    view.setUint32(e + 12, offset, true);
    out.set(img.png, offset);
    offset += img.png.length;
  });
  return out;
}
