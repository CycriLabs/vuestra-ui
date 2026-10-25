/**
 * Project point (px, py) onto the nearest wall and return the snapped
 * position + the wall's angle (degrees). Returns null if no wall is within
 * `threshold`. Used when placing and when dragging an opening, so doors and
 * windows stay glued to (and aligned with) walls.
 *
 * Ported from easy-floorplan's render.ts (MIT license).
 */
export function snapToWall(
  px: number,
  py: number,
  walls: readonly { x1: number; y1: number; x2: number; y2: number }[],
  threshold: number
): { x: number; y: number; angle: number } | null {
  let best: { x: number; y: number; angle: number } | null = null;
  let bestDist = threshold;
  for (const w of walls) {
    const dx = w.x2 - w.x1;
    const dy = w.y2 - w.y1;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) continue;
    let t = ((px - w.x1) * dx + (py - w.y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const sx = w.x1 + t * dx;
    const sy = w.y1 + t * dy;
    const dist = Math.hypot(px - sx, py - sy);
    if (dist < bestDist) {
      bestDist = dist;
      best = { x: sx, y: sy, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
    }
  }
  return best;
}
