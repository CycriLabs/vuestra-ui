import { PdfRect } from './pdf-types';
import { clientRectsToPdfRects } from './pdf-geometry';

export interface PdfTextSelection {
  page: number;
  text: string;
  rects: PdfRect[];
  /** Bottom center of the selection, relative to `relativeTo`. */
  anchor: { x: number; y: number };
}

/**
 * Reads the current document selection if it lies in a page's text layer.
 * Selections spanning several pages are limited to the page they start on.
 */
export function readTextSelection(
  scale: number,
  relativeTo: HTMLElement
): PdfTextSelection | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return null;
  }
  const text = selection.toString().replace(/\s+/g, ' ').trim();
  if (!text) {
    return null;
  }
  const anchor =
    selection.anchorNode instanceof Element
      ? selection.anchorNode
      : selection.anchorNode?.parentElement;
  const pageElement = anchor?.closest<HTMLElement>('vx-pdf-page');
  if (!pageElement || !anchor?.closest('.textLayer')) {
    return null;
  }
  const page = Number(pageElement.dataset['page']);
  const range = selection.getRangeAt(0);
  const pageRect = pageElement.getBoundingClientRect();
  const rects = clientRectsToPdfRects(
    Array.from(range.getClientRects()),
    pageRect,
    scale
  );
  if (rects.length === 0) {
    return null;
  }
  const bounds = range.getBoundingClientRect();
  const container = relativeTo.getBoundingClientRect();
  return {
    page,
    text,
    rects,
    anchor: {
      x: bounds.left + bounds.width / 2 - container.left,
      y: Math.min(bounds.bottom, pageRect.bottom) - container.top,
    },
  };
}
