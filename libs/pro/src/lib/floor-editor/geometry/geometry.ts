/**
 * Pure geometry helpers for the editor: snapping, hit-testing, group
 * translation. Ported from easy-floorplan's editor-geometry.ts
 * (https://github.com/nicosandller/easy-floorplan, MIT license).
 */
import { Floor, Wall } from '../model/floor-plan.types';

/** Element kinds addressable by the editor's selection model. */
export type SelKind = 'wall' | 'opening' | 'text' | 'furniture' | 'marker';

export interface Sel {
  kind: SelKind;
  id: string;
}

export function selKey(s: Sel): string {
  return `${s.kind}:${s.id}`;
}

/** Snapshot of an element's position at drag start, for group translation. */
export type OrigPos =
  | { kind: 'wall'; x1: number; y1: number; x2: number; y2: number }
  | { kind: 'pt'; x: number; y: number };

/** A rectangle described by two opposite corners (any orientation). */
export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

type WallSegment = Pick<Wall, 'x1' | 'y1' | 'x2' | 'y2'>;

/** Snap distance (virtual units) for wall endpoints onto each other. */
export const ENDPOINT_SNAP = 26;

/** Snap distance (virtual units) for openings onto a wall. */
export const WALL_SNAP = 35;

/** Angle (degrees) within which a drawn wall is straightened to H/V. */
export const WALL_AXIS_SNAP_DEG = 10;

/** Distance (virtual units) below which a pointer gesture counts as a click. */
export const DRAG_THRESHOLD = 4;

/**
 * Corners of different walls at most this far apart count as the same room
 * corner for stretch-dragging. Kept tight so only genuinely shared corners
 * travel together — walls that merely pass near each other don't get grabbed.
 */
export const CORNER_ATTACH_EPS = 0.75;

/** An endpoint of another wall that shares a corner with a dragged wall. */
export interface AttachedCorner {
  id: string;
  /** Which endpoint of the attached wall coincides. */
  end: 1 | 2;
  /** Which endpoint of the dragged wall it follows. */
  which: 1 | 2;
  /** Position at drag start (for whole-wall translation). */
  x0: number;
  y0: number;
}

/**
 * Endpoints of other walls sharing a corner with the grabbed wall: dragging a
 * corner or a whole wall stretches the room instead of tearing it open. Scans
 * only the grabbed endpoint's corner for an endpoint-handle drag; both
 * corners for a whole-wall drag.
 */
export function attachedCorners(
  walls: readonly Wall[],
  wallId: string,
  endpoint?: 1 | 2,
  eps = CORNER_ATTACH_EPS
): AttachedCorner[] | undefined {
  const w = walls.find(x => x.id === wallId);
  if (!w) return undefined;
  const anchors: { x: number; y: number; which: 1 | 2 }[] = [];
  if (endpoint !== 2) anchors.push({ x: w.x1, y: w.y1, which: 1 });
  if (endpoint !== 1) anchors.push({ x: w.x2, y: w.y2, which: 2 });
  const attached: AttachedCorner[] = [];
  for (const other of walls) {
    if (other.id === w.id) continue;
    for (const end of [1, 2] as const) {
      const px = end === 1 ? other.x1 : other.x2;
      const py = end === 1 ? other.y1 : other.y2;
      const a = anchors.find(an => Math.hypot(px - an.x, py - an.y) <= eps);
      if (a)
        attached.push({ id: other.id, end, which: a.which, x0: px, y0: py });
    }
  }
  return attached.length ? attached : undefined;
}

/** Nearest existing wall endpoint within `maxDist`, or null. */
export function nearestCorner(
  walls: readonly WallSegment[],
  rawX: number,
  rawY: number,
  maxDist: number
): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let bestDist = maxDist;
  for (const w of walls) {
    for (const e of [
      { x: w.x1, y: w.y1 },
      { x: w.x2, y: w.y2 },
    ]) {
      const d = Math.hypot(rawX - e.x, rawY - e.y);
      if (d < bestDist) {
        bestDist = d;
        best = { x: e.x, y: e.y };
      }
    }
  }
  return best;
}

/**
 * Snap a wall's moving endpoint while drawing. Existing corners win (so rooms
 * close/continue); otherwise, unless free-draw is on, apply "gravity" toward
 * horizontal/vertical relative to the start point. The position itself snaps
 * via `snap` (the grid by default, or nothing when snap is off) — the
 * straighten gravity only governs H/V alignment, not the position snapping.
 */
export function snapWallEnd(
  walls: readonly WallSegment[],
  x1: number,
  y1: number,
  rawX: number,
  rawY: number,
  snap: (v: number) => number,
  free: boolean,
  axisSnapDeg: number = WALL_AXIS_SNAP_DEG,
  cornerSnap = ENDPOINT_SNAP
): { x: number; y: number } {
  if (free) return { x: snap(rawX), y: snap(rawY) };
  const corner = nearestCorner(walls, rawX, rawY, cornerSnap);
  if (corner) return corner;
  const dx = rawX - x1;
  const dy = rawY - y1;
  const t = Math.tan((axisSnapDeg * Math.PI) / 180);
  // Sticky: align flat to an axis when close; the free coordinate snaps to step.
  if (Math.abs(dy) <= Math.abs(dx) * t) return { x: snap(rawX), y: y1 };
  if (Math.abs(dx) <= Math.abs(dy) * t) return { x: x1, y: snap(rawY) };
  return { x: snap(rawX), y: snap(rawY) };
}

/** All floor elements whose reference point lies inside the (any-orientation) rect. */
export function elementsInRect(f: Floor, m: Rect): Sel[] {
  const minX = Math.min(m.x0, m.x1);
  const maxX = Math.max(m.x0, m.x1);
  const minY = Math.min(m.y0, m.y1);
  const maxY = Math.max(m.y0, m.y1);
  const inside = (x: number, y: number) =>
    x >= minX && x <= maxX && y >= minY && y <= maxY;
  const out: Sel[] = [];
  for (const w of f.walls) {
    if (inside((w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2)) {
      out.push({ kind: 'wall', id: w.id });
    }
  }
  for (const o of f.openings)
    if (inside(o.x, o.y)) out.push({ kind: 'opening', id: o.id });
  for (const t of f.texts)
    if (inside(t.x, t.y)) out.push({ kind: 'text', id: t.id });
  for (const fu of f.furniture)
    if (inside(fu.x, fu.y)) out.push({ kind: 'furniture', id: fu.id });
  for (const mk of f.markers)
    if (inside(mk.x, mk.y)) out.push({ kind: 'marker', id: mk.id });
  return out;
}

/** Translate every snapshotted element by (dx, dy). */
export function applyDelta(
  f: Floor,
  dx: number,
  dy: number,
  orig: Map<string, OrigPos>
): Partial<Floor> {
  const movePt = <T extends { id: string; x: number; y: number }>(
    kind: SelKind
  ) => {
    return (el: T): T => {
      const o = orig.get(`${kind}:${el.id}`);
      return o && o.kind === 'pt' ? { ...el, x: o.x + dx, y: o.y + dy } : el;
    };
  };
  return {
    walls: f.walls.map(w => {
      const o = orig.get(`wall:${w.id}`);
      return o && o.kind === 'wall'
        ? { ...w, x1: o.x1 + dx, y1: o.y1 + dy, x2: o.x2 + dx, y2: o.y2 + dy }
        : w;
    }),
    openings: f.openings.map(movePt('opening')),
    texts: f.texts.map(movePt('text')),
    furniture: f.furniture.map(movePt('furniture')),
    markers: f.markers.map(movePt('marker')),
  };
}

// ---- furniture transform handles ---------------------------------------------

/** A resize handle: which side(s) of the box it moves, as unit signs. */
export interface ResizeHandle {
  /** −1 = left edge, 1 = right edge, 0 = width unchanged. */
  sx: -1 | 0 | 1;
  /** −1 = top edge, 1 = bottom edge, 0 = height unchanged. */
  sy: -1 | 0 | 1;
}

/** The eight resize handles; edges first so corners win where they overlap. */
export const RESIZE_HANDLES: readonly ResizeHandle[] = [
  { sx: 0, sy: -1 },
  { sx: 1, sy: 0 },
  { sx: 0, sy: 1 },
  { sx: -1, sy: 0 },
  { sx: -1, sy: -1 },
  { sx: 1, sy: -1 },
  { sx: 1, sy: 1 },
  { sx: -1, sy: 1 },
];

const RESIZE_CURSORS = ['ew-resize', 'nwse-resize', 'ns-resize', 'nesw-resize'];

/** The resize cursor matching a handle's on-screen direction for a rotated box. */
export function resizeCursor(handle: ResizeHandle, angle = 0): string {
  const deg = (Math.atan2(handle.sy, handle.sx) * 180) / Math.PI + angle;
  const bucket = Math.round((((deg % 180) + 180) % 180) / 45) % 4;
  return RESIZE_CURSORS[bucket];
}

/** A box centered on (x, y), rotated by `angle` degrees about its center. */
export interface CenteredBox {
  x: number;
  y: number;
  w: number;
  h: number;
  angle?: number;
}

export interface ResizeOptions {
  /** Smallest allowed width/height. Default 10. */
  min?: number;
  /** Snaps a size (the store's grid snap); identity when snapping is off. */
  snap?: (v: number) => number;
  /** Corner handles keep the original aspect ratio. */
  keepAspect?: boolean;
}

/**
 * Resize a rotated box by dragging one handle to (px, py): the opposite side
 * (or corner) stays fixed in place, the dragged one follows the pointer in the
 * box's own rotated frame.
 */
export function resizeBox(
  box: CenteredBox,
  handle: ResizeHandle,
  px: number,
  py: number,
  { min = 10, snap = v => v, keepAspect = false }: ResizeOptions = {}
): { x: number; y: number; w: number; h: number } {
  const { sx, sy } = handle;
  const a = ((box.angle ?? 0) * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  // Pointer in the box's local (unrotated, center-origin) frame.
  const dx = px - box.x;
  const dy = py - box.y;
  const lx = dx * cos + dy * sin;
  const ly = -dx * sin + dy * cos;
  // The fixed side opposite the handle.
  const ox = (-sx * box.w) / 2;
  const oy = (-sy * box.h) / 2;
  const size = (v: number) => Math.max(min, snap(v));
  let w = sx ? size(sx * (lx - ox)) : box.w;
  let h = sy ? size(sy * (ly - oy)) : box.h;
  if (keepAspect && sx && sy && box.w > 0 && box.h > 0) {
    // Follow whichever side moved relatively further.
    if (w / box.w >= h / box.h) h = Math.max(min, (w * box.h) / box.w);
    else w = Math.max(min, (h * box.w) / box.h);
  }
  // New center, local then world.
  const cx = sx ? ox + (sx * w) / 2 : 0;
  const cy = sy ? oy + (sy * h) / 2 : 0;
  return {
    x: box.x + cx * cos - cy * sin,
    y: box.y + cx * sin + cy * cos,
    w,
    h,
  };
}

/**
 * Angle (degrees, [0, 360)) that points a box's top edge at (px, py) — the
 * rotate handle sits above the top edge, so "pointer straight up" is 0°.
 * `snapDeg > 0` rounds to that step.
 */
export function rotationTowards(
  cx: number,
  cy: number,
  px: number,
  py: number,
  snapDeg = 0
): number {
  let deg = (Math.atan2(py - cy, px - cx) * 180) / Math.PI + 90;
  if (snapDeg > 0) deg = Math.round(deg / snapDeg) * snapDeg;
  return ((deg % 360) + 360) % 360;
}
