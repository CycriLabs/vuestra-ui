import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tooltip } from '@vuestra/components/tooltip';
import { createId } from '../ink/ink-geometry';
import { InkTool } from '../ink/ink-preferences';
import { VpPdfError } from '../pdf-error/pdf-error';
import { supportsPdf } from '../pdf-worker/pdf-browser-support';
import { PdfPageAnnotations } from './pdf-types';
import { extractText, loadPdf, readPageSizes } from './pdf-document';
import {
  CSS_UNITS,
  emptyPageAnnotations,
  findInPages,
  hasAnnotations,
  PAGE_PADDING,
  pageIndexAt,
  pageTops,
  withPage,
} from './pdf-geometry';
import { VpPdfPage } from './pdf-page';
import { PdfTextSelection, readTextSelection } from './pdf-selection';
import { VpPdfThumbnails } from './pdf-thumbnails';
import { PdfZoomController } from './pdf-zoom';

export type PdfAnnotatorState =
  | 'empty'
  | 'loading'
  | 'ready'
  | 'error'
  | 'unsupported';

/**
 * Shows a PDF with continuous scrolling and lets the user annotate it with
 * handwriting, highlights (freehand or from text selections) and sticky text
 * notes. Annotations are stored per page in PDF points.
 */
@Component({
  selector: 'vp-pdf-annotator',
  imports: [
    TranslocoDirective,
    Button,
    Icon,
    Tooltip,
    VpPdfError,
    VpPdfPage,
    VpPdfThumbnails,
  ],
  templateUrl: './pdf-annotator.html',
  host: {
    class: 'flex min-h-0 overflow-hidden',
  },
})
export class VpPdfAnnotator {
  readonly source = input<Uint8Array | null>();
  readonly annotations = input.required<Record<number, PdfPageAnnotations>>();
  readonly tool = input<InkTool>('select');
  readonly highlightColor = input('#facc15');
  readonly showThumbnails = input(true);
  /** Current page (1-based); follows scrolling, setting it scrolls there. */
  readonly page = model(1);
  /** 1 = 100 %. */
  readonly zoom = model(1);

  readonly annotationsChange = output<Record<number, PdfPageAnnotations>>();
  readonly loaded = output<{ pageCount: number }>();
  readonly textExtracted = output<string[]>();
  readonly quote = output<{ page: number; text: string }>();

  private readonly injector = inject(Injector);
  private readonly scroller =
    viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly content = viewChild<ElementRef<HTMLElement>>('content');
  private readonly pages = viewChildren(VpPdfPage);

  protected readonly doc = signal<PDFDocumentProxy | null>(null);
  protected readonly sizes = signal<[number, number][]>([]);
  protected readonly state = signal<PdfAnnotatorState>('empty');
  protected readonly selection = signal<PdfTextSelection | null>(null);
  protected readonly scale = computed(() => this.zoom() * CSS_UNITS);
  protected readonly zoomPercent = computed(() =>
    Math.round(this.zoom() * 100)
  );
  protected readonly annotated = computed(
    () =>
      new Set(
        Object.entries(this.annotations())
          .filter(([, page]) => hasAnnotations(page))
          .map(([page]) => Number(page))
      )
  );

  protected readonly zoomer = new PdfZoomController({
    zoom: this.zoom,
    sizes: () => this.sizes(),
    scroller: () => this.scroller().nativeElement,
    injector: this.injector,
  });
  private texts: string[] = [];
  private loadId = 0;
  private reportedPage = 1;
  /** Page to restore once its position is known after loading. */
  private initialPage: number | null = null;

  constructor() {
    effect(() => {
      const source = this.source();
      untracked(() => void this.load(source ?? null));
    });
    effect(() => {
      const zoom = this.zoom();
      untracked(() => {
        this.selection.set(null);
        this.zoomer.apply(zoom);
      });
    });
    effect(() => {
      const page = this.page();
      untracked(() => {
        if (page !== this.reportedPage) {
          this.goToPage(page);
        }
      });
    });
    inject(DestroyRef).onDestroy(() => {
      this.loadId++;
      void this.doc()?.loadingTask.destroy();
    });
  }

  /** Pages containing `query` (case-insensitive) with match counts. */
  find(query: string): { page: number; count: number }[] {
    return findInPages(this.texts, query);
  }

  goToPage(page: number) {
    const count = this.sizes().length;
    if (count === 0) {
      this.reportedPage = page;
      return;
    }
    const target = Math.min(Math.max(1, Math.round(page)), count);
    this.reportedPage = target;
    if (this.page() !== target) {
      this.page.set(target);
    }
    const top = pageTops(this.sizes(), this.scale())[target - 1];
    this.scroller().nativeElement.scrollTop = top - PAGE_PADDING / 2;
  }

  fitWidth() {
    this.zoomer.fitWidth();
  }

  setZoom(zoom: number, anchor?: { x: number; y: number }) {
    this.zoomer.set(zoom, anchor);
  }

  protected onScroll() {
    const el = this.scroller().nativeElement;
    const tops = pageTops(this.sizes(), this.scale());
    if (tops.length === 0) {
      return;
    }
    const page = pageIndexAt(tops, el.scrollTop + el.clientHeight * 0.3) + 1;
    if (page !== this.reportedPage) {
      this.reportedPage = page;
      this.page.set(page);
    }
  }

  protected onWheel(event: WheelEvent) {
    this.zoomer.gestures.wheel(event);
  }

  protected onGesture(event: Event) {
    this.zoomer.gestures.gesture(event);
  }

  protected onPointerDown(event: PointerEvent) {
    this.zoomer.gestures.pointerDown(event);
  }

  protected onPointerMove(event: PointerEvent) {
    this.zoomer.gestures.pointerMove(event);
  }

  protected onPointerUp(event: PointerEvent) {
    const wasClick = this.zoomer.gestures.pointerUp(event);
    if (this.tool() !== 'select') {
      return;
    }
    // let the browser finalize the selection first
    setTimeout(() => this.inspectSelection(event, wasClick));
  }

  protected onPageChange(page: number, annotations: PdfPageAnnotations) {
    this.annotationsChange.emit(
      withPage(this.annotations(), page, annotations)
    );
  }

  protected highlightSelection() {
    const selection = this.selection();
    if (!selection) {
      return;
    }
    const page = this.annotations()[selection.page] ?? emptyPageAnnotations();
    this.onPageChange(selection.page, {
      ...page,
      highlights: [
        ...page.highlights,
        {
          id: createId(),
          color: this.highlightColor(),
          rects: selection.rects,
          text: selection.text,
          comment: '',
        },
      ],
    });
    this.clearSelection();
  }

  protected quoteSelection() {
    const selection = this.selection();
    if (selection) {
      this.quote.emit({ page: selection.page, text: selection.text });
    }
    this.clearSelection();
  }

  protected copySelection() {
    const text = this.selection()?.text;
    if (text) {
      void navigator.clipboard?.writeText(text);
    }
    this.clearSelection();
  }

  protected clearSelection() {
    this.selection.set(null);
    window.getSelection()?.removeAllRanges();
  }

  private inspectSelection(event: PointerEvent, wasClick: boolean) {
    const content = this.content()?.nativeElement;
    if (!content) {
      return;
    }
    const selection = readTextSelection(this.scale(), content);
    this.selection.set(selection);
    if (selection || !wasClick) {
      return;
    }
    const target = event.target as Element | null;
    const pageNumber = Number(
      target?.closest<HTMLElement>('vp-pdf-page')?.dataset['page'] ?? 0
    );
    for (const page of this.pages()) {
      if (page.pageNumber() === pageNumber) {
        page.selectHighlightAt(event.clientX, event.clientY);
      } else {
        page.clearHighlight();
      }
    }
  }

  private async load(source: Uint8Array | null) {
    const id = ++this.loadId;
    const cancelled = () => id !== this.loadId;
    void this.doc()?.loadingTask.destroy();
    this.doc.set(null);
    this.sizes.set([]);
    this.selection.set(null);
    this.texts = [];
    this.initialPage = this.page() > 1 ? this.page() : null;
    if (!source) {
      this.state.set('empty');
      return;
    }
    if (!supportsPdf()) {
      this.state.set('unsupported');
      return;
    }
    this.state.set('loading');
    try {
      const doc = await loadPdf(source);
      if (cancelled()) {
        void doc.loadingTask.destroy();
        return;
      }
      this.doc.set(doc);
      await readPageSizes(
        doc,
        sizes => {
          const first = this.sizes().length === 0;
          this.sizes.set(sizes);
          if (first) {
            this.state.set('ready');
            this.loaded.emit({ pageCount: doc.numPages });
          }
          if (this.initialPage && sizes.length >= this.initialPage) {
            this.restoreInitialPage(this.initialPage);
            this.initialPage = null;
          }
        },
        cancelled
      );
      const texts = await extractText(doc, cancelled);
      if (texts && !cancelled()) {
        this.texts = texts;
        this.textExtracted.emit(texts);
      }
    } catch {
      if (!cancelled()) {
        this.state.set('error');
      }
    }
  }

  private restoreInitialPage(page: number) {
    afterNextRender(() => this.goToPage(page), { injector: this.injector });
  }
}
