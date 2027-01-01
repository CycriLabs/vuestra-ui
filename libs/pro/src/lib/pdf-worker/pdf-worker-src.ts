import { version } from 'pdfjs-dist';

/**
 * Address of the pdf.js worker, which each app copies to its assets.
 *
 * It is absolute, because pdf.js falls back to `import()`, which rejects
 * `assets/…`. The version gives each release its own address: the file name has
 * no hash, but is cached for a year, and pdf.js refuses a worker of another
 * version.
 */
export function pdfWorkerSrc(): string {
  const url = new URL('assets/pdf.worker.min.mjs', document.baseURI);
  url.searchParams.set('v', version);
  return url.href;
}
