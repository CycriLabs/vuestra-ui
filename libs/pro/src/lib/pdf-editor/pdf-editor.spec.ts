import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import { stubPdfFeatures } from '../pdf-worker/pdf-browser-support.testing';
import { pdfWorkerSrc } from '../pdf-worker/pdf-worker-src';
import { VpPdfEditor } from './pdf-editor';

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: {},
  version: '1.2.3',
  getDocument: vi.fn(),
}));

const TEXTS = {
  loading: 'Loading',
  retry: 'Try again',
  'error-title': 'Not opened',
  'error-text': 'Damaged',
  'unsupported-title': 'Too old',
  'unsupported-text': 'Update',
};

describe('VpPdfEditor', () => {
  let fixture: ComponentFixture<VpPdfEditor>;
  let element: HTMLElement;
  let restoreFeatures: () => void;

  beforeEach(() => {
    vi.mocked(getDocument).mockReset();
    restoreFeatures = stubPdfFeatures();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { pdfAnnotator: TEXTS } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
  });

  afterEach(() => restoreFeatures());

  /** Lets the next `getDocument()` load what `result` returns. */
  function answer(result: () => Promise<unknown>) {
    const destroy = vi.fn(() => Promise.resolve());
    vi.mocked(getDocument).mockImplementationOnce(
      () => ({ promise: result(), destroy }) as never
    );
    return destroy;
  }

  /** A PDF whose given pages cannot be drawn. */
  function pdf(numPages: number, brokenPages: number[] = []) {
    return {
      numPages,
      getPage: vi.fn(async (page: number) => ({
        getViewport: () => ({ width: 10, height: 10 }),
        render: () => ({
          promise: brokenPages.includes(page)
            ? Promise.reject(new Error('broken page'))
            : Promise.resolve(),
          cancel: vi.fn(),
        }),
      })),
    };
  }

  async function open(src: string) {
    fixture.componentRef.setInput('src', src);
    await settle();
  }

  async function settle() {
    await fixture.whenStable();
    // the promises of pdf.js are not tracked by the fixture
    await new Promise(resolve => setTimeout(resolve));
    await fixture.whenStable();
  }

  async function click(label: string) {
    Array.from(element.querySelectorAll('button'))
      .find(button => button.textContent?.trim() === label)
      ?.click();
    await settle();
  }

  function canvasHidden() {
    return element.querySelector('canvas')?.classList.contains('hidden');
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(VpPdfEditor);
    element = fixture.nativeElement;
  });

  it('should load the PDF from the given URL', async () => {
    answer(() => Promise.resolve(pdf(3)));
    await open('blob:report');

    expect(getDocument).toHaveBeenCalledWith({ url: 'blob:report' });
    expect(GlobalWorkerOptions.workerSrc).toBe(pdfWorkerSrc());
    expect(element.textContent).toMatch(/Page:\s*1\s*\/\s*3/);
    expect(canvasHidden()).toBe(false);
  });

  it('should show that the PDF is loading', async () => {
    answer(() => new Promise(() => undefined));
    await open('blob:report');

    expect(element.textContent).toContain('Loading');
    expect(canvasHidden()).toBe(true);
  });

  it('should show an error when loading fails', async () => {
    answer(() => Promise.reject(new Error('damaged')));
    await open('blob:report');

    expect(element.textContent).toContain('Not opened');
    expect(element.textContent).toContain('Damaged');
    expect(canvasHidden()).toBe(true);
  });

  it('should load the same PDF again', async () => {
    const destroy = answer(() => Promise.reject(new Error('damaged')));
    await open('blob:report');
    answer(() => Promise.resolve(pdf(1)));
    await click('Try again');

    expect(destroy).toHaveBeenCalled();
    expect(getDocument).toHaveBeenCalledTimes(2);
    expect(getDocument).toHaveBeenLastCalledWith({ url: 'blob:report' });
    expect(element.querySelector('vp-pdf-error')).toBeNull();
    expect(canvasHidden()).toBe(false);
  });

  it('should show another PDF after an error', async () => {
    answer(() => Promise.reject(new Error('damaged')));
    await open('blob:report');
    answer(() => Promise.resolve(pdf(2)));
    await open('blob:other');

    expect(getDocument).toHaveBeenLastCalledWith({ url: 'blob:other' });
    expect(element.querySelector('vp-pdf-error')).toBeNull();
    expect(element.textContent).toMatch(/Page:\s*1\s*\/\s*2/);
  });

  it('should ignore the error of a PDF that was replaced', async () => {
    let fail: (error: Error) => void = () => undefined;
    answer(() => new Promise((_, reject) => (fail = reject)));
    await open('blob:report');
    answer(() => Promise.resolve(pdf(2)));
    await open('blob:other');
    fail(new Error('destroyed'));
    await settle();

    expect(element.querySelector('vp-pdf-error')).toBeNull();
    expect(canvasHidden()).toBe(false);
  });

  it('should show an error when the next page cannot be drawn', async () => {
    answer(() => Promise.resolve(pdf(2, [2])));
    await open('blob:report');
    await click('Next');

    expect(element.textContent).toContain('Not opened');
    expect(canvasHidden()).toBe(true);
  });

  it('should only say that the browser is too old', async () => {
    restoreFeatures();
    restoreFeatures = stubPdfFeatures({ sumPrecise: false });
    await open('blob:report');

    expect(getDocument).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Too old');
    expect(element.textContent).toContain('Update');
    expect(element.querySelector('button')).toBeNull();
  });
});
