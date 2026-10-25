import { CanvasItemColor } from './canvas-types';

export const CANVAS_COLORS: CanvasItemColor[] = [
  'none',
  'yellow',
  'green',
  'blue',
  'pink',
  'purple',
  'gray',
];

/**
 * Translucent tints that work on both light and dark backgrounds; the text
 * keeps the theme's foreground color.
 */
const TINTS: Record<Exclude<CanvasItemColor, 'none'>, [string, string]> = {
  yellow: ['250 204 21', '#fef3c7'],
  green: ['74 222 128', '#dcfce7'],
  blue: ['96 165 250', '#dbeafe'],
  pink: ['244 114 182', '#fce7f3'],
  purple: ['192 132 252', '#f3e8ff'],
  gray: ['148 163 184', '#f1f5f9'],
};

export function cardBackground(color: CanvasItemColor): string | null {
  return color === 'none' ? null : `rgb(${TINTS[color][0]} / 0.22)`;
}

export function cardBorder(color: CanvasItemColor): string | null {
  return color === 'none' ? null : `rgb(${TINTS[color][0]} / 0.55)`;
}

/** Opaque light variant used for exports (always rendered on white). */
export function exportBackground(color: CanvasItemColor): string | null {
  return color === 'none' ? null : TINTS[color][1];
}

/** Swatch shown in the color picker. */
export function swatchColor(color: CanvasItemColor): string {
  return color === 'none' ? 'transparent' : `rgb(${TINTS[color][0]})`;
}
