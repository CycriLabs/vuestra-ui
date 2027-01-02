/**
 * Whether the browser has the features that pdf.js needs to draw pages.
 *
 * In older browsers pdf.js still loads a PDF and fails only while drawing, so
 * check this before loading. Review the list on each update of `pdfjs-dist`.
 */
export function supportsPdf(): boolean {
  return 'getOrInsertComputed' in Map.prototype && 'sumPrecise' in Math;
}
