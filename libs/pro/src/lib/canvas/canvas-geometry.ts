import { InkStroke } from '../ink/ink-types';
import { strokeBounds } from '../ink/ink-geometry';
import { CanvasDocument, CanvasItem, CanvasViewport } from './canvas-types';

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 4;

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

export function screenToWorld(
  vp: CanvasViewport,
  sx: number,
  sy: number
): Point {
  return { x: (sx - vp.x) / vp.zoom, y: (sy - vp.y) / vp.zoom };
}

export function worldToScreen(
  vp: CanvasViewport,
  wx: number,
  wy: number
): Point {
  return { x: wx * vp.zoom + vp.x, y: wy * vp.zoom + vp.y };
}

/**
 * Changes the zoom while keeping the world point under `(sx, sy)` in place.
 */
export function zoomAround(
  vp: CanvasViewport,
  sx: number,
  sy: number,
  zoom: number
): CanvasViewport {
  const next = clampZoom(zoom);
  const world = screenToWorld(vp, sx, sy);
  return { x: sx - world.x * next, y: sy - world.y * next, zoom: next };
}

export function itemRect(item: CanvasItem): Rect {
  return { x: item.x, y: item.y, w: item.w, h: item.h };
}

export function strokeRect(stroke: InkStroke): Rect {
  const b = strokeBounds(stroke);
  return { x: b.minX, y: b.minY, w: b.maxX - b.minX, h: b.maxY - b.minY };
}

export function normalizeRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): Rect {
  return {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    w: Math.abs(x2 - x1),
    h: Math.abs(y2 - y1),
  };
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return (
    a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h
  );
}

export function rectContains(rect: Rect, x: number, y: number): boolean {
  return (
    x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h
  );
}

export function unionRects(rects: Rect[]): Rect | null {
  if (rects.length === 0) {
    return null;
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const r of rects) {
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.w);
    maxY = Math.max(maxY, r.y + r.h);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

/** Bounds of all items and strokes, `null` for an empty canvas. */
export function contentBounds(body: CanvasDocument): Rect | null {
  return unionRects([
    ...body.items.map(itemRect),
    ...body.strokes.map(strokeRect),
  ]);
}

/** Bounds of the items and strokes with the given ids. */
export function selectionBounds(
  body: CanvasDocument,
  ids: ReadonlySet<string>
): Rect | null {
  return unionRects([
    ...body.items.filter(i => ids.has(i.id)).map(itemRect),
    ...body.strokes.filter(s => ids.has(s.id)).map(strokeRect),
  ]);
}

/**
 * A viewport showing `bounds` centered in a `width × height` screen area.
 */
export function fitViewport(
  bounds: Rect | null,
  width: number,
  height: number,
  padding = 48,
  maxZoom = 1
): CanvasViewport {
  if (!bounds || width <= 0 || height <= 0) {
    return { x: width / 2, y: height / 2, zoom: 1 };
  }
  const zoom = clampZoom(
    Math.min(
      maxZoom,
      (width - 2 * padding) / Math.max(bounds.w, 1),
      (height - 2 * padding) / Math.max(bounds.h, 1)
    )
  );
  return {
    x: width / 2 - (bounds.x + bounds.w / 2) * zoom,
    y: height / 2 - (bounds.y + bounds.h / 2) * zoom,
    zoom,
  };
}

/** Ids of all items and strokes touched by the marquee (world coords). */
export function marqueeHits(body: CanvasDocument, marquee: Rect): string[] {
  return [
    ...body.items
      .filter(i => rectsIntersect(itemRect(i), marquee))
      .map(i => i.id),
    ...body.strokes
      .filter(s => rectsIntersect(strokeRect(s), marquee))
      .map(s => s.id),
  ];
}

/** All text on the canvas, e.g. for search indexing. */
export function canvasText(body: CanvasDocument): string {
  return body.items
    .filter(item => item.type === 'text')
    .map(item => item.text.trim())
    .filter(Boolean)
    .join('\n');
}
