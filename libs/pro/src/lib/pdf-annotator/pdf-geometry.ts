import {
  PdfHighlight,
  PdfPageAnnotations,
  PdfRect,
  PdfTextNote,
} from './pdf-types';

/** CSS pixels per PDF point at 100 % zoom (96 dpi / 72 dpi). */
export const CSS_UNITS = 96 / 72;

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function emptyPageAnnotations(): PdfPageAnnotations {
  return { strokes: [], highlights: [], texts: [] };
}

export function hasAnnotations(page: PdfPageAnnotations | undefined): boolean {
  return (
    !!page &&
    (page.strokes.length > 0 ||
      page.highlights.length > 0 ||
      page.texts.length > 0)
  );
}

/**
 * Returns a new record with one page replaced; all other pages keep their
 * identity so unchanged pages don't re-render.
 */
export function withPage(
  pages: Record<number, PdfPageAnnotations>,
  page: number,
  annotations: PdfPageAnnotations
): Record<number, PdfPageAnnotations> {
  const next = { ...pages };
  if (hasAnnotations(annotations)) {
    next[page] = annotations;
  } else {
    delete next[page];
  }
  return next;
}

/**
 * Converts client rects (e.g. from `Range.getClientRects()`) into PDF point
 * rects relative to the page. Rects outside the page are dropped, the rest
 * merged per line.
 */
export function clientRectsToPdfRects(
  rects: readonly RectLike[],
  page: RectLike,
  scale: number
): PdfRect[] {
  const inside = rects
    .filter(r => r.width > 0.5 && r.height > 0.5)
    .filter(
      r =>
        r.left + r.width > page.left &&
        r.left < page.left + page.width &&
        r.top + r.height > page.top &&
        r.top < page.top + page.height
    )
    .map<PdfRect>(r => [
      round((r.left - page.left) / scale),
      round((r.top - page.top) / scale),
      round(r.width / scale),
      round(r.height / scale),
    ]);
  return mergeRects(inside);
}

/**
 * Merges rects on the same line that overlap or nearly touch horizontally.
 */
export function mergeRects(rects: readonly PdfRect[]): PdfRect[] {
  const sorted = [...rects].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const merged: PdfRect[] = [];
  for (const rect of sorted) {
    const last = merged[merged.length - 1];
    if (last && sameLine(last, rect) && rect[0] <= last[0] + last[2] + 3) {
      const x = Math.min(last[0], rect[0]);
      const y = Math.min(last[1], rect[1]);
      const right = Math.max(last[0] + last[2], rect[0] + rect[2]);
      const bottom = Math.max(last[1] + last[3], rect[1] + rect[3]);
      merged[merged.length - 1] = [x, y, round(right - x), round(bottom - y)];
    } else {
      merged.push(rect);
    }
  }
  return merged;
}

function sameLine(a: PdfRect, b: PdfRect): boolean {
  const centerA = a[1] + a[3] / 2;
  const centerB = b[1] + b[3] / 2;
  return Math.abs(centerA - centerB) < Math.min(a[3], b[3]) / 2;
}

export function rectContains(rect: PdfRect, x: number, y: number, pad = 0) {
  return (
    x >= rect[0] - pad &&
    x <= rect[0] + rect[2] + pad &&
    y >= rect[1] - pad &&
    y <= rect[1] + rect[3] + pad
  );
}

export function highlightAt(
  highlights: readonly PdfHighlight[],
  x: number,
  y: number,
  pad = 0
): PdfHighlight | undefined {
  // topmost (last drawn) first
  return [...highlights]
    .reverse()
    .find(h => h.rects.some(r => rectContains(r, x, y, pad)));
}

/**
 * Text notes have no stored height; assume a generous one for hit tests.
 */
export function textNoteAt(
  texts: readonly PdfTextNote[],
  x: number,
  y: number
): PdfTextNote | undefined {
  return [...texts]
    .reverse()
    .find(t => rectContains([t.x, t.y, t.w, estimateNoteHeight(t)], x, y, 2));
}

export function estimateNoteHeight(note: PdfTextNote): number {
  const charsPerLine = Math.max(8, note.w / (note.fontSize * 0.5));
  const lines = note.text
    .split('\n')
    .reduce(
      (sum, line) => sum + Math.max(1, Math.ceil(line.length / charsPerLine)),
      0
    );
  return lines * note.fontSize * 1.35 + 16;
}

/**
 * Counts case-insensitive occurrences of `query` per page.
 */
export function findInPages(
  texts: readonly string[],
  query: string
): { page: number; count: number }[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return [];
  }
  const results: { page: number; count: number }[] = [];
  texts.forEach((text, index) => {
    const haystack = text.toLowerCase();
    let count = 0;
    let position = haystack.indexOf(needle);
    while (position !== -1) {
      count++;
      position = haystack.indexOf(needle, position + needle.length);
    }
    if (count > 0) {
      results.push({ page: index + 1, count });
    }
  });
  return results;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Vertical gap between pages in CSS pixels (`gap-4`). */
export const PAGE_GAP = 16;
/** Padding around the pages in CSS pixels (`p-6`). */
export const PAGE_PADDING = 24;

/**
 * Top offsets (CSS pixels) of the pages inside the scroll content.
 */
export function pageTops(
  sizes: readonly (readonly [number, number])[],
  scale: number
): number[] {
  const tops: number[] = [];
  let top = PAGE_PADDING;
  for (const [, height] of sizes) {
    tops.push(top);
    top += height * scale + PAGE_GAP;
  }
  return tops;
}

/** Index of the last page starting at or above `y`. */
export function pageIndexAt(tops: readonly number[], y: number): number {
  let index = 0;
  for (let i = 0; i < tops.length; i++) {
    if (tops[i] <= y) {
      index = i;
    } else {
      break;
    }
  }
  return index;
}
