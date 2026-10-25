import { InkStroke } from './ink-types';
import { strokeBounds, strokeOutline, unionBounds } from './ink-geometry';

const HIGHLIGHTER_OPACITY = 0.35;

/**
 * Colors are stored as theme-independent values. `currentColor` ink follows
 * the text color so black handwriting stays readable in dark mode.
 */
export function resolveInkColor(color: string, foreground: string): string {
  return color === 'currentColor' ? foreground : color;
}

const pathCache = new WeakMap<InkStroke, Path2D>();

function pathOf(stroke: InkStroke): Path2D {
  let path = pathCache.get(stroke);
  if (!path) {
    path = new Path2D(strokeOutline(stroke));
    pathCache.set(stroke, path);
  }
  return path;
}

export function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: InkStroke,
  foreground: string
) {
  ctx.save();
  ctx.fillStyle = resolveInkColor(stroke.color, foreground);
  if (stroke.pen === 'highlighter') {
    ctx.globalAlpha = HIGHLIGHTER_OPACITY;
  }
  ctx.fill(pathOf(stroke), 'nonzero');
  ctx.restore();
}

export function drawStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: readonly InkStroke[],
  foreground: string
) {
  // highlighters go underneath the pen strokes, like on paper
  for (const stroke of strokes) {
    if (stroke.pen === 'highlighter') {
      drawStroke(ctx, stroke, foreground);
    }
  }
  for (const stroke of strokes) {
    if (stroke.pen !== 'highlighter') {
      drawStroke(ctx, stroke, foreground);
    }
  }
}

/**
 * Renders strokes as `<path>` elements for SVG export.
 */
export function strokesToSvgPaths(
  strokes: readonly InkStroke[],
  foreground = '#111111'
): string {
  return [...strokes]
    .sort(
      (a, b) =>
        Number(b.pen === 'highlighter') - Number(a.pen === 'highlighter')
    )
    .map(stroke => {
      const opacity =
        stroke.pen === 'highlighter'
          ? ` fill-opacity="${HIGHLIGHTER_OPACITY}"`
          : '';
      return `<path d="${strokeOutline(stroke)}" fill="${resolveInkColor(stroke.color, foreground)}"${opacity}/>`;
    })
    .join('');
}

/**
 * A self-contained SVG document of the strokes, cropped to their bounds.
 */
export function strokesToSvg(
  strokes: readonly InkStroke[],
  options: { padding?: number; width?: number; height?: number } = {}
): string {
  const padding = options.padding ?? 8;
  const bounds = unionBounds(strokes.map(strokeBounds));
  const minX = options.width !== undefined ? 0 : (bounds?.minX ?? 0) - padding;
  const minY = options.height !== undefined ? 0 : (bounds?.minY ?? 0) - padding;
  const width =
    options.width ?? (bounds ? bounds.maxX - bounds.minX + 2 * padding : 1);
  const height =
    options.height ?? (bounds ? bounds.maxY - bounds.minY + 2 * padding : 1);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${width} ${height}" ` +
    `width="${width}" height="${height}">${strokesToSvgPaths(strokes)}</svg>`
  );
}
