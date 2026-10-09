import { InkStroke } from './ink-types';

/** Pressure used for devices that don't report any (mouse, most touch). */
export const DEFAULT_PRESSURE = 0.5;

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function createId(): string {
  return crypto.randomUUID();
}

export function pointCount(stroke: InkStroke): number {
  return Math.floor(stroke.points.length / 3);
}

/**
 * Radius of a stroke at the given pressure. Highlighters have a constant
 * width, pens get thinner with less pressure.
 */
export function strokeRadius(stroke: InkStroke, pressure: number): number {
  if (stroke.pen === 'highlighter') {
    return stroke.width / 2;
  }
  return (stroke.width * (0.35 + 0.65 * pressure)) / 2;
}

/**
 * Builds the outline of a stroke as SVG path data, which is used for both
 * canvas rendering (via `Path2D`) and SVG export. Pens vary in width with
 * pressure; highlighters are drawn with a constant width.
 */
export function strokeOutline(stroke: InkStroke): string {
  const pts = stroke.points;
  const n = pointCount(stroke);
  if (n === 0) {
    return '';
  }
  if (n === 1) {
    return dot(pts[0], pts[1], strokeRadius(stroke, pts[2]));
  }

  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const prev = Math.max(0, i - 1) * 3;
    const next = Math.min(n - 1, i + 1) * 3;
    let dx = pts[next] - pts[prev];
    let dy = pts[next + 1] - pts[prev + 1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const r = strokeRadius(stroke, pts[i * 3 + 2]);
    const x = pts[i * 3];
    const y = pts[i * 3 + 1];
    left.push([x - dy * r, y + dx * r]);
    right.push([x + dy * r, y - dx * r]);
  }

  const startR = strokeRadius(stroke, pts[2]);
  const endR = strokeRadius(stroke, pts[(n - 1) * 3 + 2]);
  const end = right[n - 1];
  const start = left[0];

  return [
    `M${fmt(start[0])} ${fmt(start[1])}`,
    smooth(left),
    `A${fmt(endR)} ${fmt(endR)} 0 0 1 ${fmt(end[0])} ${fmt(end[1])}`,
    smooth(right.slice().reverse()),
    `A${fmt(startR)} ${fmt(startR)} 0 0 1 ${fmt(start[0])} ${fmt(start[1])}`,
    'Z',
  ].join(' ');
}

/** Quadratic curves through the midpoints of consecutive points. */
function smooth(points: [number, number][]): string {
  if (points.length < 3) {
    return points.map(([x, y]) => `L${fmt(x)} ${fmt(y)}`).join(' ');
  }
  const parts: string[] = [];
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    parts.push(
      `Q${fmt(x)} ${fmt(y)} ${fmt((x + nx) / 2)} ${fmt((y + ny) / 2)}`
    );
  }
  const [lx, ly] = points[points.length - 1];
  parts.push(`L${fmt(lx)} ${fmt(ly)}`);
  return parts.join(' ');
}

function dot(x: number, y: number, r: number): string {
  return (
    `M${fmt(x - r)} ${fmt(y)} ` +
    `A${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(x + r)} ${fmt(y)} ` +
    `A${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(x - r)} ${fmt(y)} Z`
  );
}

function fmt(value: number): string {
  return (Math.round(value * 100) / 100).toString();
}

export function strokeBounds(stroke: InkStroke): Bounds {
  const pts = stroke.points;
  const pad = stroke.width;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < pts.length; i += 3) {
    minX = Math.min(minX, pts[i]);
    minY = Math.min(minY, pts[i + 1]);
    maxX = Math.max(maxX, pts[i]);
    maxY = Math.max(maxY, pts[i + 1]);
  }
  return {
    minX: minX - pad,
    minY: minY - pad,
    maxX: maxX + pad,
    maxY: maxY + pad,
  };
}

export function unionBounds(bounds: Bounds[]): Bounds | null {
  if (bounds.length === 0) {
    return null;
  }
  return bounds.reduce((a, b) => ({
    minX: Math.min(a.minX, b.minX),
    minY: Math.min(a.minY, b.minY),
    maxX: Math.max(a.maxX, b.maxX),
    maxY: Math.max(a.maxY, b.maxY),
  }));
}

/**
 * Whether a circle of `radius` around `(x, y)` touches the stroke.
 */
export function hitsStroke(
  stroke: InkStroke,
  x: number,
  y: number,
  radius: number
): boolean {
  const b = strokeBounds(stroke);
  if (
    x < b.minX - radius ||
    x > b.maxX + radius ||
    y < b.minY - radius ||
    y > b.maxY + radius
  ) {
    return false;
  }
  const pts = stroke.points;
  const n = pointCount(stroke);
  const reach = radius + stroke.width / 2;
  if (n === 1) {
    return Math.hypot(pts[0] - x, pts[1] - y) <= reach;
  }
  for (let i = 0; i < n - 1; i++) {
    const d = distanceToSegment(
      x,
      y,
      pts[i * 3],
      pts[i * 3 + 1],
      pts[i * 3 + 3],
      pts[i * 3 + 4]
    );
    if (d <= reach) {
      return true;
    }
  }
  return false;
}

export function distanceToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  const t =
    lengthSq === 0
      ? 0
      : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function translateStroke(
  stroke: InkStroke,
  dx: number,
  dy: number
): InkStroke {
  const points = stroke.points.slice();
  for (let i = 0; i < points.length; i += 3) {
    points[i] = round(points[i] + dx);
    points[i + 1] = round(points[i + 1] + dy);
  }
  return { ...stroke, points };
}

export function round(value: number): number {
  return Math.round(value * 10) / 10;
}
