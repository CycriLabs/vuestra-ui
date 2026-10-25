import {
  DEFAULT_GRID,
  DEFAULT_HEIGHT,
  DEFAULT_WIDTH,
  Floor,
  FloorPlan,
  Wall,
} from './floor-plan.types';

export function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

/** A fresh, empty floor (optionally seeded with walls). */
export function makeFloor(name: string, walls: Wall[] = []): Floor {
  return {
    id: uid('floor'),
    name,
    walls,
    openings: [],
    texts: [],
    furniture: [],
    markers: [],
  };
}

export function emptyPlan(): FloorPlan {
  return {
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    grid: DEFAULT_GRID,
    floors: [makeFloor('Floor 1')],
  };
}

/**
 * Backfill missing element arrays and guarantee at least one floor.
 * Hand-written or externally stored plans routinely omit arrays an element
 * type they don't use; the render paths map over them directly.
 */
export function normalizePlan(
  p: Partial<FloorPlan> | null | undefined
): FloorPlan {
  const floors = (p?.floors ?? []).map(normalizeFloor);
  return {
    width: p?.width ?? DEFAULT_WIDTH,
    height: p?.height ?? DEFAULT_HEIGHT,
    ...(p?.grid !== undefined && { grid: p.grid }),
    ...(p?.snap !== undefined && { snap: p.snap }),
    ...(p?.background !== undefined && { background: p.background }),
    ...(p?.defaultFloor !== undefined && { defaultFloor: p.defaultFloor }),
    floors: floors.length ? floors : [makeFloor('Floor 1')],
  };
}

function normalizeFloor(f: Floor): Floor {
  return {
    ...f,
    walls: f.walls ?? [],
    openings: f.openings ?? [],
    texts: f.texts ?? [],
    furniture: f.furniture ?? [],
    markers: f.markers ?? [],
  };
}

/**
 * Structural equality for JSON-shaped plan data. A missing key and an
 * `undefined` value compare equal, so a serialization round-trip (which drops
 * undefined-valued keys) is not treated as an external change.
 */
export function plansEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false;
    }
    return a.every((v, i) => plansEqual(v, b[i]));
  }
  if (
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    a === null ||
    b === null
  ) {
    return false;
  }
  const ra = a as Record<string, unknown>;
  const rb = b as Record<string, unknown>;
  for (const k of new Set([...Object.keys(ra), ...Object.keys(rb)])) {
    if (!plansEqual(ra[k], rb[k])) return false;
  }
  return true;
}

/**
 * Resolve a `snap` value into the effective step for placement / drag / nudge
 * / wall drawing, given the visible `grid`: unset follows the grid, `0` means
 * free placement, any other number is an absolute step.
 */
export function resolveSnap(
  snap: number | null | undefined,
  grid: number
): number {
  return snap == null ? grid : snap;
}

/** Express a custom snap step as a whole percentage of the grid, for the UI. */
export function snapToGridPercent(snap: number, grid: number): number {
  if (grid <= 0) return 100;
  return Math.round((snap / grid) * 100);
}

/** Convert a percentage-of-grid back into an absolute snap step (min 1). */
export function gridPercentToSnap(percent: number, grid: number): number {
  return Math.max(1, Math.round((grid * percent) / 100));
}
