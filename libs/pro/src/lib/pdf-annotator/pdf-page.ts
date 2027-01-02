import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Icon } from '@vuestra/components/icon';
import { InkStroke } from '../ink/ink-types';
import { createId } from '../ink/ink-geometry';
import { InkTool } from '../ink/ink-preferences';
import { VpInkSurface } from '../ink/ink-surface';
import { PdfHighlight, PdfPageAnnotations, PdfTextNote } from './pdf-types';
import { VpPdfHighlightBar } from './pdf-highlight-bar';
import { PdfPageRenderer } from './pdf-page-renderer';
import { emptyPageAnnotations, highlightAt, textNoteAt } from './pdf-geometry';
import { VpPdfTextNote } from './pdf-text-note';

const RENDER_DEBOUNCE = 150;
const TEXT_NOTE_COLOR = '#fef08a';
const TEXT_NOTE_WIDTH = 180;
const TEXT_NOTE_FONT_SIZE = 11;

/**
 * One PDF page with its annotation layers. Rendering is lazy: the canvas and
 * text layer only exist while the page is near the viewport.
 */
@Component({
  selector: 'vp-pdf-page',
  imports: [
    TranslocoDirective,
    Icon,
    VpInkSurface,
    VpPdfHighlightBar,
    VpPdfTextNote,
  ],
  templateUrl: './pdf-page.html',
  styleUrl: './pdf-page.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'relative block bg-white shadow-sm ring-1 ring-black/5',
    '[attr.data-page]': 'pageNumber()',
    '[style.width.px]': 'width() * scale()',
    '[style.height.px]': 'height() * scale()',
    '[style.--total-scale-factor]': 'scale()',
    '[style.--scale-round-x]': '"1px"',
    '[style.--scale-round-y]': '"1px"',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(click)': 'onClick($event)',
  },
})
export class VpPdfPage {
  readonly doc = input.required<PDFDocumentProxy>();
  readonly pageNumber = input.required<number>();
  /** Page width in PDF points. */
  readonly width = input.required<number>();
  /** Page height in PDF points. */
  readonly height = input.required<number>();
  /** CSS pixels per PDF point. */
  readonly scale = input.required<number>();
  readonly tool = input<InkTool>('select');
  readonly annotations = input<PdfPageAnnotations | undefined>();
  /** Scroll container used to decide when to render the page. */
  readonly root = input<HTMLElement | null>(null);

  readonly annotationsChange = output<PdfPageAnnotations>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly canvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly textLayer =
    viewChild.required<ElementRef<HTMLElement>>('textLayer');

  protected readonly page = computed(
    () => this.annotations() ?? emptyPageAnnotations()
  );
  protected readonly visible = signal(false);
  protected readonly failed = signal(false);
  protected readonly selectedHighlight = signal<string | null>(null);
  protected readonly newNote = signal<string | null>(null);
  protected readonly editedHighlight = computed(() =>
    this.page().highlights.find(h => h.id === this.selectedHighlight())
  );
  protected readonly textInteractive = computed(() => this.tool() === 'select');
  protected readonly notesInteractive = computed(() => {
    const tool = this.tool();
    return tool === 'select' || tool === 'text';
  });

  private renderer: PdfPageRenderer | null = null;
  private renderTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.renderer = new PdfPageRenderer(
        this.canvas().nativeElement,
        this.textLayer().nativeElement
      );
      const observer = new IntersectionObserver(
        entries => this.visible.set(entries.some(e => e.isIntersecting)),
        { root: this.root(), rootMargin: '1200px 200px' }
      );
      observer.observe(this.host.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
    destroyRef.onDestroy(() => {
      clearTimeout(this.renderTimer);
      this.renderer?.release();
    });

    effect(() => {
      const visible = this.visible();
      const doc = this.doc();
      const page = this.pageNumber();
      const scale = this.scale();
      untracked(() => this.scheduleRender(visible, doc, page, scale));
    });
  }

  private scheduleRender(
    visible: boolean,
    doc: PDFDocumentProxy,
    page: number,
    scale: number
  ) {
    clearTimeout(this.renderTimer);
    if (!visible) {
      this.renderer?.release();
      return;
    }
    this.renderTimer = setTimeout(
      () => void this.render(doc, page, scale),
      RENDER_DEBOUNCE
    );
  }

  private async render(doc: PDFDocumentProxy, page: number, scale: number) {
    try {
      await this.renderer?.render(doc, page, scale);
      this.failed.set(false);
    } catch {
      this.failed.set(true);
    }
  }

  protected rectStyle(rect: number[]) {
    const s = this.scale();
    return {
      left: `${rect[0] * s}px`,
      top: `${rect[1] * s}px`,
      width: `${rect[2] * s}px`,
      height: `${rect[3] * s}px`,
    };
  }

  protected barPosition(highlight: PdfHighlight) {
    const last = highlight.rects[highlight.rects.length - 1];
    const s = this.scale();
    const left = Math.min(last[0] * s, this.width() * s - 260);
    return {
      left: `${Math.max(0, left)}px`,
      top: `${(last[1] + last[3]) * s + 6}px`,
    };
  }

  protected commentMarker(highlight: PdfHighlight) {
    const last = highlight.rects[highlight.rects.length - 1];
    const s = this.scale();
    return {
      left: `${(last[0] + last[2]) * s + 2}px`,
      top: `${last[1] * s - 6}px`,
    };
  }

  protected onStrokes(strokes: InkStroke[]) {
    this.emit({ strokes });
  }

  protected updateHighlight(
    highlight: PdfHighlight,
    change: Partial<PdfHighlight>
  ) {
    this.emit({
      highlights: this.page().highlights.map(h =>
        h.id === highlight.id ? { ...h, ...change } : h
      ),
    });
  }

  protected removeHighlight(highlight: PdfHighlight) {
    this.selectedHighlight.set(null);
    this.emit({
      highlights: this.page().highlights.filter(h => h.id !== highlight.id),
    });
  }

  protected updateNote(note: PdfTextNote) {
    this.emit({
      texts: this.page().texts.map(t => (t.id === note.id ? note : t)),
    });
  }

  protected removeNote(note: PdfTextNote) {
    this.emit({ texts: this.page().texts.filter(t => t.id !== note.id) });
  }

  /** Selects the highlight at a client position; used by the annotator. */
  selectHighlightAt(clientX: number, clientY: number): boolean {
    const { x, y } = this.toPage(clientX, clientY);
    const hit = highlightAt(this.page().highlights, x, y, 1);
    this.selectedHighlight.set(hit?.id ?? null);
    return !!hit;
  }

  clearHighlight() {
    this.selectedHighlight.set(null);
  }

  protected onPointerDown(event: PointerEvent) {
    if (this.tool() === 'eraser') {
      this.eraseAt(event);
    }
  }

  protected onPointerMove(event: PointerEvent) {
    if (this.tool() === 'eraser' && event.buttons === 1) {
      this.eraseAt(event);
    }
  }

  protected onClick(event: MouseEvent) {
    if (this.tool() !== 'text') {
      return;
    }
    const { x, y } = this.toPage(event.clientX, event.clientY);
    const note: PdfTextNote = {
      id: createId(),
      x: Math.round(Math.min(x, this.width() - TEXT_NOTE_WIDTH) * 10) / 10,
      y: Math.round(y * 10) / 10,
      w: TEXT_NOTE_WIDTH,
      text: '',
      color: TEXT_NOTE_COLOR,
      fontSize: TEXT_NOTE_FONT_SIZE,
    };
    this.newNote.set(note.id);
    this.emit({ texts: [...this.page().texts, note] });
  }

  private eraseAt(event: PointerEvent) {
    const { x, y } = this.toPage(event.clientX, event.clientY);
    const page = this.page();
    const highlight = highlightAt(page.highlights, x, y, 2);
    const note = textNoteAt(page.texts, x, y);
    if (highlight || note) {
      this.emit({
        highlights: page.highlights.filter(h => h !== highlight),
        texts: page.texts.filter(t => t !== note),
      });
    }
  }

  private toPage(clientX: number, clientY: number) {
    const rect = this.host.nativeElement.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / this.scale(),
      y: (clientY - rect.top) / this.scale(),
    };
  }

  private emit(change: Partial<PdfPageAnnotations>) {
    this.annotationsChange.emit({ ...this.page(), ...change });
  }
}
