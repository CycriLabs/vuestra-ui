/**
 * Furniture line-art as data: each glyph is a list of SVG primitives inside a
 * w×h box centered at the origin (the component translates/rotates it into
 * place). Shape geometry ported from easy-floorplan's render.ts
 * (https://github.com/nicosandller/easy-floorplan, MIT license).
 */
import { FurnitureType, SectionalHand } from '../model/floor-plan.types';

/** Fraction of the bounding box the chaise occupies, and the seat's depth. */
export const SECTIONAL_CHAISE_FRACTION = 0.42;
export const SECTIONAL_SEAT_FRACTION = 0.55;

export type GlyphPrimitive =
  | {
      kind: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      width?: number;
      opacity?: number;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      width?: number;
      opacity?: number;
    }
  | {
      kind: 'ellipse';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      width?: number;
      fillOpacity?: number;
    }
  | {
      kind: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      rx?: number;
      width?: number;
      fillOpacity?: number;
      dash?: string;
      opacity?: number;
    }
  | { kind: 'path'; d: string; width?: number }
  | { kind: 'polygon'; points: string; fillOpacity?: number };

/**
 * The six corners of an L-shaped sectional, centered on the origin, back at
 * −y. `hand` is read facing the sofa from the front: a `right` sectional puts
 * the chaise on your right. `left` is the same polygon mirrored across x.
 */
export function sectionalPoints(
  w: number,
  h: number,
  hand: SectionalHand = 'right'
): Array<[number, number]> {
  const hw = w / 2;
  const hh = h / 2;
  const seat = h * SECTIONAL_SEAT_FRACTION;
  const chaise = w * SECTIONAL_CHAISE_FRACTION;
  const pts: Array<[number, number]> = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [hw - chaise, hh],
    [hw - chaise, -hh + seat],
    [-hw, -hh + seat],
  ];
  return hand === 'left'
    ? pts.map(([x, y]) => [-x, y] as [number, number])
    : pts;
}

/** Base outline + per-type detail strokes for a furniture glyph. */
export function furnitureGlyph(
  type: FurnitureType,
  w: number,
  h: number,
  hand: SectionalHand = 'right'
): GlyphPrimitive[] {
  const hw = w / 2;
  const hh = h / 2;

  const base: GlyphPrimitive =
    type === 'sectional'
      ? {
          kind: 'polygon',
          points: sectionalPoints(w, h, hand)
            .map(p => p.join(','))
            .join(' '),
          fillOpacity: 0.12,
        }
      : type === 'roundTable' || type === 'plant' || type === 'waterHeater'
        ? { kind: 'ellipse', cx: 0, cy: 0, rx: hw, ry: hh, fillOpacity: 0.12 }
        : type === 'rug'
          ? {
              kind: 'rect',
              x: -hw,
              y: -hh,
              w,
              h,
              rx: Math.min(w, h) * 0.12,
              fillOpacity: 0.08,
              dash: '8 5',
            }
          : { kind: 'rect', x: -hw, y: -hh, w, h, rx: 4, fillOpacity: 0.12 };

  return [base, ...furnitureDetail(type, w, h, hand)];
}

function furnitureDetail(
  type: FurnitureType,
  w: number,
  h: number,
  hand: SectionalHand
): GlyphPrimitive[] {
  const hw = w / 2;
  const hh = h / 2;
  switch (type) {
    case 'chair':
      return [
        {
          kind: 'line',
          x1: -hw,
          y1: -hh + h * 0.22,
          x2: hw,
          y2: -hh + h * 0.22,
        },
      ];
    case 'sofa':
      return [
        { kind: 'line', x1: -hw, y1: -hh + h * 0.3, x2: hw, y2: -hh + h * 0.3 },
        {
          kind: 'line',
          x1: -hw + w * 0.12,
          y1: -hh + h * 0.3,
          x2: -hw + w * 0.12,
          y2: hh,
        },
        {
          kind: 'line',
          x1: hw - w * 0.12,
          y1: -hh + h * 0.3,
          x2: hw - w * 0.12,
          y2: hh,
        },
      ];
    case 'bed':
      return [
        {
          kind: 'line',
          x1: -hw,
          y1: -hh + h * 0.26,
          x2: hw,
          y2: -hh + h * 0.26,
        },
        {
          kind: 'rect',
          x: -hw + w * 0.1,
          y: -hh + h * 0.06,
          w: w * 0.34,
          h: h * 0.14,
          rx: 3,
          width: 1.5,
        },
        {
          kind: 'rect',
          x: hw - w * 0.44,
          y: -hh + h * 0.06,
          w: w * 0.34,
          h: h * 0.14,
          rx: 3,
          width: 1.5,
        },
      ];
    case 'fridge':
      return [
        { kind: 'line', x1: -hw, y1: -hh + h * 0.4, x2: hw, y2: -hh + h * 0.4 },
        {
          kind: 'line',
          x1: hw - w * 0.16,
          y1: -hh + h * 0.12,
          x2: hw - w * 0.16,
          y2: -hh + h * 0.3,
        },
        {
          kind: 'line',
          x1: hw - w * 0.16,
          y1: -hh + h * 0.5,
          x2: hw - w * 0.16,
          y2: hh - h * 0.16,
        },
      ];
    case 'stove': {
      const r = Math.min(w, h) * 0.16;
      const ox = w * 0.22;
      const oy = h * 0.22;
      return [
        { kind: 'circle', cx: -ox, cy: -oy, r },
        { kind: 'circle', cx: ox, cy: -oy, r },
        { kind: 'circle', cx: -ox, cy: oy, r },
        { kind: 'circle', cx: ox, cy: oy, r },
      ];
    }
    case 'sink':
      return [
        {
          kind: 'rect',
          x: -hw + w * 0.12,
          y: -hh + h * 0.18,
          w: w * 0.76,
          h: h * 0.5,
          rx: 4,
        },
        { kind: 'circle', cx: 0, cy: -hh + h * 0.1, r: Math.min(w, h) * 0.05 },
      ];
    case 'toilet':
      return [
        {
          kind: 'rect',
          x: -hw + w * 0.1,
          y: -hh,
          w: w * 0.8,
          h: h * 0.22,
          rx: 3,
        },
        {
          kind: 'ellipse',
          cx: 0,
          cy: hh - h * 0.32,
          rx: w * 0.34,
          ry: h * 0.3,
        },
      ];
    case 'stairs': {
      const steps = 7;
      const out: GlyphPrimitive[] = [];
      for (let i = 1; i < steps; i++) {
        const y = -hh + (h / steps) * i;
        out.push({ kind: 'line', x1: -hw, y1: y, x2: hw, y2: y, width: 1.5 });
      }
      out.push({
        kind: 'line',
        x1: 0,
        y1: hh - 6,
        x2: 0,
        y2: -hh + 6,
        width: 1.5,
      });
      out.push({
        kind: 'path',
        d: `M ${-w * 0.12} ${-hh + h * 0.16} L 0 ${-hh + 4} L ${w * 0.12} ${-hh + h * 0.16}`,
        width: 1.5,
      });
      return out;
    }
    case 'tv':
      return [
        { kind: 'line', x1: -w * 0.18, y1: hh, x2: w * 0.18, y2: hh + h },
      ];
    case 'desk':
      return [
        {
          kind: 'line',
          x1: -hw,
          y1: -hh + h * 0.55,
          x2: hw,
          y2: -hh + h * 0.55,
          width: 1.5,
          opacity: 0.7,
        },
      ];
    case 'wardrobe':
      return [
        { kind: 'line', x1: 0, y1: -hh, x2: 0, y2: hh },
        {
          kind: 'line',
          x1: -w * 0.06,
          y1: -h * 0.1,
          x2: -w * 0.06,
          y2: h * 0.1,
        },
        { kind: 'line', x1: w * 0.06, y1: -h * 0.1, x2: w * 0.06, y2: h * 0.1 },
      ];
    case 'plant': {
      const r = Math.min(w, h) * 0.18;
      return [
        { kind: 'circle', cx: 0, cy: -h * 0.12, r, width: 1.5 },
        { kind: 'circle', cx: -w * 0.16, cy: h * 0.08, r, width: 1.5 },
        { kind: 'circle', cx: w * 0.16, cy: h * 0.08, r, width: 1.5 },
      ];
    }
    case 'rug':
      return [
        {
          kind: 'rect',
          x: -hw + w * 0.1,
          y: -hh + h * 0.1,
          w: w * 0.8,
          h: h * 0.8,
          rx: Math.min(w, h) * 0.08,
          width: 1.5,
          opacity: 0.6,
        },
      ];
    case 'washer':
    case 'dryer': {
      const r = Math.min(w, h) * 0.3;
      const out: GlyphPrimitive[] = [
        {
          kind: 'line',
          x1: -hw + w * 0.06,
          y1: -hh + h * 0.18,
          x2: hw - w * 0.06,
          y2: -hh + h * 0.18,
          width: 1.5,
          opacity: 0.7,
        },
        { kind: 'circle', cx: 0, cy: h * 0.06, r },
      ];
      out.push(
        type === 'dryer'
          ? {
              kind: 'circle',
              cx: 0,
              cy: h * 0.06,
              r: r * 0.45,
              width: 1.5,
              opacity: 0.7,
            }
          : {
              kind: 'circle',
              cx: -hw + w * 0.16,
              cy: -hh + h * 0.09,
              r: Math.min(w, h) * 0.045,
              width: 1.5,
            }
      );
      return out;
    }
    case 'dishwasher':
      return [
        {
          kind: 'rect',
          x: -hw + w * 0.1,
          y: -hh + h * 0.24,
          w: w * 0.8,
          h: h * 0.62,
          rx: 3,
          width: 1.5,
          opacity: 0.8,
        },
        {
          kind: 'line',
          x1: -hw + w * 0.06,
          y1: hh - h * 0.12,
          x2: hw - w * 0.06,
          y2: hh - h * 0.12,
        },
      ];
    case 'waterHeater':
      return [
        {
          kind: 'circle',
          cx: 0,
          cy: 0,
          r: Math.min(hw, hh) * 0.34,
          width: 1.5,
        },
      ];
    case 'airHandler':
      return [
        {
          kind: 'line',
          x1: -hw + w * 0.08,
          y1: -hh + h * 0.08,
          x2: hw - w * 0.08,
          y2: hh - h * 0.08,
          width: 1.5,
          opacity: 0.8,
        },
        {
          kind: 'line',
          x1: -hw + w * 0.08,
          y1: hh - h * 0.08,
          x2: hw - w * 0.08,
          y2: -hh + h * 0.08,
          width: 1.5,
          opacity: 0.8,
        },
      ];
    case 'bathtub':
      return [
        {
          kind: 'rect',
          x: -hw + w * 0.06,
          y: -hh + h * 0.12,
          w: w * 0.88,
          h: h * 0.76,
          rx: Math.min(w, h) * 0.12,
        },
        {
          kind: 'circle',
          cx: -hw + w * 0.14,
          cy: 0,
          r: Math.min(w, h) * 0.055,
          width: 1.5,
        },
      ];
    case 'vanity':
      return [
        { kind: 'ellipse', cx: 0, cy: h * 0.06, rx: w * 0.2, ry: h * 0.26 },
        {
          kind: 'circle',
          cx: 0,
          cy: -hh + h * 0.14,
          r: Math.min(w, h) * 0.05,
          width: 1.5,
        },
      ];
    case 'sectional': {
      const pts = sectionalPoints(w, h, hand);
      const seatY = pts[4][1];
      const backY = -hh + h * 0.16;
      const divX = pts[3][0];
      const armX = hand === 'left' ? hw - w * 0.09 : -hw + w * 0.09;
      return [
        { kind: 'line', x1: -hw, y1: backY, x2: hw, y2: backY },
        { kind: 'line', x1: armX, y1: backY, x2: armX, y2: seatY },
        { kind: 'line', x1: divX, y1: backY, x2: divX, y2: hh },
      ];
    }
    case 'table':
    case 'roundTable':
    default:
      return [];
  }
}
