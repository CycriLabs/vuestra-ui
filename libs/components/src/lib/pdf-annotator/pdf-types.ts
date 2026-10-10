import { InkStroke } from '../ink/ink-types';

/**
 * Rectangle `[x, y, width, height]` in PDF points (viewport at scale 1, origin
 * top left).
 */
export type PdfRect = [number, number, number, number];

export interface PdfHighlight {
  id: string;
  color: string;
  rects: PdfRect[];
  text: string;
  comment: string;
}

export interface PdfTextNote {
  id: string;
  x: number;
  y: number;
  w: number;
  text: string;
  color: string;
  fontSize: number;
}

/**
 * Annotations of a single PDF page.
 */
export interface PdfPageAnnotations {
  strokes: InkStroke[];
  highlights: PdfHighlight[];
  texts: PdfTextNote[];
}
