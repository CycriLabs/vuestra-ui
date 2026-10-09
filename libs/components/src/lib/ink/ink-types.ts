export type InkPen = 'pen' | 'highlighter';

/**
 * A single handwritten stroke. Coordinates are in the unit space of the
 * surface the stroke lives on (CSS pixels of an ink surface, world units of a
 * canvas, PDF points of a PDF page).
 */
export interface InkStroke {
  id: string;
  pen: InkPen;
  color: string;
  /**
   * Nominal width; the drawn width varies with pressure for `pen`.
   */
  width: number;
  /**
   * Flat list of `x, y, pressure` triplets. Pressure is 0..1.
   */
  points: number[];
}
