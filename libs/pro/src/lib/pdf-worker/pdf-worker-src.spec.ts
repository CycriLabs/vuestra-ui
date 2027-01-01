import { pdfWorkerSrc } from './pdf-worker-src';

const pdfjs = vi.hoisted(() => ({ version: '1.2.3' }));

vi.mock('pdfjs-dist', () => ({
  get version() {
    return pdfjs.version;
  },
}));

describe('pdfWorkerSrc', () => {
  let base: HTMLBaseElement;

  beforeEach(() => {
    pdfjs.version = '1.2.3';
    base = document.createElement('base');
    document.head.append(base);
  });

  afterEach(() => {
    base.remove();
    history.replaceState(null, '', '/');
  });

  it('should be a full address below the base of the app', () => {
    base.href = 'https://vuestra.test/app/';

    expect(pdfWorkerSrc()).toBe(
      'https://vuestra.test/app/assets/pdf.worker.min.mjs?v=1.2.3'
    );
  });

  it('should not depend on the current page', () => {
    base.setAttribute('href', '/');
    history.replaceState(null, '', '/documents/42/details?tab=files#page');

    expect(pdfWorkerSrc()).toBe(
      `${location.origin}/assets/pdf.worker.min.mjs?v=1.2.3`
    );
  });

  it('should change with the version of pdf.js', () => {
    const before = pdfWorkerSrc();
    pdfjs.version = '1.2.4';

    expect(pdfWorkerSrc()).not.toBe(before);
  });
});
