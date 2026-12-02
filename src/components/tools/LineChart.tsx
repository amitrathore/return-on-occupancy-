/**
 * Minimal accessible line chart (single series, single y-axis).
 * Two related measures are shown as separate stacked charts sharing an x-axis,
 * never a dual axis. Hover shows a crosshair and tooltip; the parent can sync
 * the hovered x across charts.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export interface Point {
  x: number;
  y: number;
}

interface Props {
  title: string;
  points: Point[];
  formatX: (x: number) => string;
  formatY: (y: number) => string;
  /** Fixed y-domain, e.g. [0, 1] for occupancy. Defaults to data range including zero. */
  yDomain?: [number, number];
  height?: number;
  /** Highlighted point (e.g. best price). */
  markerX?: number | undefined;
  markerLabel?: string;
  /** Reference point (e.g. current price), drawn as a hollow marker. */
  referenceX?: number | undefined;
  referenceLabel?: string;
  /** Shade the x-range where a condition holds, with a label. */
  shade?: { from: number; to: number; label: string } | null;
  hoverX: number | null;
  onHover: (x: number | null) => void;
}

const M = { top: 16, right: 28, bottom: 30, left: 64 };

function niceTicks(min: number, max: number, count = 4): number[] {
  if (max === min) return [min];
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw) ?? raw;
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let t = start; t <= max + step * 1e-9; t += step) ticks.push(Math.round(t / step) * step);
  return ticks;
}

export default function LineChart(props: Props) {
  const { points, formatX, formatY, height = 220, hoverX, onHover } = props;
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => entry && setWidth(Math.max(280, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (points.length === 0) return null;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const [yMin, yMax] = props.yDomain ?? [Math.min(0, ...ys), Math.max(0, ...ys) * 1.08 || 1];
  const iw = width - M.left - M.right;
  const ih = height - M.top - M.bottom;
  const sx = (x: number) => M.left + (xMax === xMin ? iw / 2 : ((x - xMin) / (xMax - xMin)) * iw);
  const sy = (y: number) => M.top + ih - ((y - yMin) / (yMax - yMin || 1)) * ih;
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join("");
  const yTicks = niceTicks(yMin, yMax);
  const xTicks = niceTicks(xMin, xMax, Math.max(2, Math.floor(iw / 90)));
  const hovered = hoverX === null ? null : points.reduce((a, b) => (Math.abs(b.x - hoverX) < Math.abs(a.x - hoverX) ? b : a));
  const at = (x: number | undefined) => (x === undefined ? undefined : points.find((p) => p.x === x));
  const marker = at(props.markerX);
  const reference = at(props.referenceX);

  const fromPointer = (clientX: number) => {
    const rect = ref.current!.getBoundingClientRect();
    const x = xMin + ((clientX - rect.left - M.left) / iw) * (xMax - xMin);
    onHover(Math.min(xMax, Math.max(xMin, x)));
  };
  const onKey = (e: KeyboardEvent) => {
    const i = hovered ? points.indexOf(hovered) : -1;
    if (e.key === "ArrowRight") onHover(points[Math.min(points.length - 1, i + 1)]!.x);
    else if (e.key === "ArrowLeft") onHover(points[Math.max(0, i - 1)]!.x);
    else return;
    e.preventDefault();
  };

  return (
    <figure>
      <figcaption className="text-sm font-semibold text-heading">{props.title}</figcaption>
      <div
        ref={ref}
        className="relative mt-2 touch-none"
        tabIndex={0}
        role="img"
        aria-label={`${props.title}. Use left and right arrow keys to inspect values.`}
        onPointerMove={(e) => fromPointer(e.clientX)}
        onPointerDown={(e) => fromPointer(e.clientX)}
        onPointerLeave={() => onHover(null)}
        onKeyDown={onKey}
        onBlur={() => onHover(null)}
      >
        <svg width={width} height={height} className="block max-w-full" aria-hidden="true">
          {props.shade && (
            <g>
              <rect
                x={sx(props.shade.from)}
                y={M.top}
                width={Math.max(0, sx(props.shade.to) - sx(props.shade.from))}
                height={ih}
                fill="var(--surface-muted)"
              />
              <text x={sx(props.shade.from) + 6} y={M.top + 14} fontSize="11" fill="var(--text-muted)">
                {props.shade.label}
              </text>
            </g>
          )}
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={sy(t)} y2={sy(t)} stroke="var(--rule)" strokeWidth="1" />
              <text x={M.left - 8} y={sy(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--text-muted)" className="num">
                {formatY(t)}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <text key={t} x={sx(t)} y={height - 8} textAnchor="middle" fontSize="11" fill="var(--text-muted)" className="num">
              {formatX(t)}
            </text>
          ))}
          <path d={path} fill="none" stroke="var(--link)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {reference && (
            <circle cx={sx(reference.x)} cy={sy(reference.y)} r="5" fill="var(--surface)" stroke="var(--link)" strokeWidth="2" />
          )}
          {marker && (
            <g>
              <circle cx={sx(marker.x)} cy={sy(marker.y)} r="6" fill="var(--heading)" stroke="var(--surface)" strokeWidth="2" />
              {props.markerLabel && (
                <text
                  x={sx(marker.x)}
                  y={sy(marker.y) - 12}
                  textAnchor={sx(marker.x) > width - 90 ? "end" : "middle"}
                  fontSize="11"
                  fontWeight="600"
                  fill="var(--heading)"
                >
                  {props.markerLabel}
                </text>
              )}
            </g>
          )}
          {hovered && (
            <g>
              <line x1={sx(hovered.x)} x2={sx(hovered.x)} y1={M.top} y2={M.top + ih} stroke="var(--control-border)" strokeWidth="1" />
              <circle cx={sx(hovered.x)} cy={sy(hovered.y)} r="5" fill="var(--link)" stroke="var(--surface)" strokeWidth="2" />
            </g>
          )}
        </svg>
        {hovered && (
          <div
            className="pointer-events-none absolute top-1 rounded-md border border-rule bg-surface px-2.5 py-1.5 text-xs shadow-sm"
            style={{ left: Math.min(width - 150, Math.max(0, sx(hovered.x) + 10)) }}
          >
            <span className="block text-muted">Price {formatX(hovered.x)}</span>
            <span className="num block font-semibold text-heading">{formatY(hovered.y)}</span>
          </div>
        )}
      </div>
    </figure>
  );
}
