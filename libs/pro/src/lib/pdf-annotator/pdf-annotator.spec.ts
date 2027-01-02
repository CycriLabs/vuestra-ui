import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { stubPdfFeatures } from '../pdf-worker/pdf-browser-support.testing';
import { VpPdfAnnotator } from './pdf-annotator';
import { loadPdf } from './pdf-document';
import { PdfPageRenderer } from './pdf-page-renderer';

vi.mock('./pdf-document', async original => ({
  ...(await original<typeof import('./pdf-document')>()),
  loadPdf: vi.fn(),
  extractText: vi.fn(async () => null),
}));

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: {},
  version: '1.2.3',
}));

/** Reports each element as visible at once. */
class IntersectionObserverStub {
  constructor(
    private readonly callback: (entries: { isIntersecting: boolean }[]) => void
  ) {}

  observe() {
    this.callback([{ isIntersecting: true }]);
  }

  disconnect() {
    // nothing to release
  }
}

describe('VpPdfAnnotator', () => {
  let fixture: ComponentFixture<VpPdfAnnotator>;
  let element: HTMLElement;
  let restoreFeatures: () => void;

  beforeEach(() => {
    vi.mocked(loadPdf).mockReset();
    vi.stubGlobal('IntersectionObserver', IntersectionObserverStub);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      }
    );
    Element.prototype.scrollIntoView = vi.fn();
    restoreFeatures = stubPdfFeatures();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              pdfAnnotator: {
                'error-title': 'Not opened',
                'unsupported-title': 'Too old',
                'page-error': 'Page not shown',
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    fixture = TestBed.createComponent(VpPdfAnnotator);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('annotations', {});
    fixture.componentRef.setInput('source', new Uint8Array([1]));
  });

  afterEach(() => {
    restoreFeatures();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should show an error when loading fails', async () => {
    vi.mocked(loadPdf).mockRejectedValue(new Error('damaged'));
    await fixture.whenStable();

    await vi.waitFor(() => expect(element.textContent).toContain('Not opened'));
    expect(element.querySelector('vp-pdf-error button')).toBeNull();
  });

  it('should only say that the browser is too old', async () => {
    restoreFeatures();
    restoreFeatures = stubPdfFeatures({ getOrInsertComputed: false });
    await fixture.whenStable();

    expect(element.textContent).toContain('Too old');
    expect(loadPdf).not.toHaveBeenCalled();
  });

  it('should show the error of a page in its place', async () => {
    vi.mocked(loadPdf).mockResolvedValue({
      numPages: 1,
      getPage: async () => ({
        getViewport: () => ({ width: 10, height: 10 }),
        // pdf.js throws at once if a feature is missing
        render: () => {
          throw new Error('broken page');
        },
        cleanup: () => undefined,
      }),
      loadingTask: { destroy: () => Promise.resolve() },
    } as never);
    const render = vi.spyOn(PdfPageRenderer.prototype, 'render');
    await fixture.whenStable();

    await vi.waitFor(() =>
      expect(element.querySelector('vp-pdf-page')?.textContent).toContain(
        'Page not shown'
      )
    );
    expect(render).toHaveBeenCalled();
    expect(element.querySelector('vp-pdf-error')).toBeNull();
  });
});
