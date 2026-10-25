/**
 * The editor's view onto the plan: the stage is translated by (x, y) screen
 * px and scaled by `zoom` (screen px per virtual unit), like a diagramming
 * canvas. Pure functions only — the store holds the signal.
 */
export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 4;

/** Breathing room (px) around the plan when fitting it into view. */
export const FIT_PADDING = 24;

export function clampZoom(z: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
}

/**
 * Change the zoom keeping the plan point under the screen anchor (ax, ay)
 * — the pointer for wheel zoom, the view center for buttons — in place.
 */
export function zoomAround(
  v: Viewport,
  zoom: number,
  ax: number,
  ay: number
): Viewport {
  const z = clampZoom(zoom);
  const k = z / v.zoom;
  return { x: ax - (ax - v.x) * k, y: ay - (ay - v.y) * k, zoom: z };
}

/** Zoom (never above 100%) and center so the whole plan is visible. */
export function fitViewport(
  planW: number,
  planH: number,
  viewW: number,
  viewH: number,
  pad = FIT_PADDING
): Viewport {
  const zoom = clampZoom(
    Math.min(1, (viewW - 2 * pad) / planW, (viewH - 2 * pad) / planH)
  );
  return {
    x: (viewW - planW * zoom) / 2,
    y: (viewH - planH * zoom) / 2,
    zoom,
  };
}
