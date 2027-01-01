import type { PDFDocumentProxy } from 'pdfjs-dist';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import { pdfWorkerSrc } from '../pdf-worker/pdf-worker-src';

const SIZE_CHUNK = 25;

export function loadPdf(source: Uint8Array): Promise<PDFDocumentProxy> {
  GlobalWorkerOptions.workerSrc = pdfWorkerSrc();
  // pdf.js transfers the buffer to its worker, so hand it a copy
  return getDocument({ data: source.slice() }).promise;
}

/**
 * Reads the page sizes (PDF points, rotation applied) in chunks and reports
 * each chunk, so the first pages can be laid out right away.
 */
export async function readPageSizes(
  doc: PDFDocumentProxy,
  onChunk: (sizes: [number, number][]) => void,
  isCancelled: () => boolean
) {
  const sizes: [number, number][] = [];
  for (let start = 1; start <= doc.numPages; start += SIZE_CHUNK) {
    const end = Math.min(doc.numPages, start + SIZE_CHUNK - 1);
    const pages = await Promise.all(
      Array.from({ length: end - start + 1 }, (_, i) => doc.getPage(start + i))
    );
    if (isCancelled()) {
      return;
    }
    for (const page of pages) {
      const { width, height } = page.getViewport({ scale: 1 });
      sizes.push([width, height]);
    }
    onChunk(sizes.slice());
  }
}

/**
 * Extracts the plain text of all pages, one page per idle period.
 */
export async function extractText(
  doc: PDFDocumentProxy,
  isCancelled: () => boolean
): Promise<string[] | null> {
  const texts: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    await idle();
    if (isCancelled()) {
      return null;
    }
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    texts.push(
      content.items
        .map(item =>
          'str' in item ? item.str + (item.hasEOL ? '\n' : '') : ''
        )
        .join('')
        .replace(/[ \t]+/g, ' ')
        .trim()
    );
  }
  return texts;
}

function idle(): Promise<void> {
  return new Promise(resolve => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => resolve(), { timeout: 200 });
    } else {
      setTimeout(resolve, 0);
    }
  });
}
