import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

const THUMB_WIDTH = 96;

/**
 * A lazily rendered, low resolution thumbnail of one page.
 */
@Component({
  selector: 'vp-pdf-thumbnail',
  template: `<canvas #canvas class="block size-full"></canvas>`,
  host: { class: 'block bg-white' },
})
export class VpPdfThumbnail {
  readonly doc = input.required<PDFDocumentProxy>();
  readonly pageNumber = input.required<number>();
  readonly root = input<HTMLElement | null>(null);

  private readonly canvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private rendered = false;
  private task: RenderTask | null = null;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new IntersectionObserver(
        entries => {
          if (entries.some(e => e.isIntersecting)) {
            void this.render();
          }
        },
        { root: this.root(), rootMargin: '400px 0px' }
      );
      observer.observe(host.nativeElement);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        this.task?.cancel();
      });
    });
  }

  private async render() {
    if (this.rendered) {
      return;
    }
    this.rendered = true;
    try {
      const page = await this.doc().getPage(this.pageNumber());
      const base = page.getViewport({ scale: 1 });
      const ratio = window.devicePixelRatio || 1;
      const viewport = page.getViewport({
        scale: (THUMB_WIDTH * ratio) / base.width,
      });
      const canvas = this.canvas().nativeElement;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      this.task = page.render({ canvas, viewport });
      await this.task.promise;
    } catch {
      this.rendered = false;
    }
  }
}

/**
 * Vertical rail of page thumbnails; marks the current page and pages with
 * annotations.
 */
@Component({
  selector: 'vp-pdf-thumbnails',
  imports: [VpPdfThumbnail],
  template: `
    <div class="flex flex-col items-center gap-3 p-3">
      @for (size of sizes(); track $index) {
        <button
          class="group flex flex-col items-center gap-1"
          type="button"
          [attr.aria-current]="current() === $index + 1 ? 'page' : null"
          [attr.aria-label]="pageLabel() + ' ' + ($index + 1)"
          [attr.data-thumb]="$index + 1"
          (click)="selected.emit($index + 1)"
        >
          <vp-pdf-thumbnail
            class="ring-offset-muted rounded-sm shadow-sm ring-2 ring-offset-2 transition-shadow"
            [class.ring-primary]="current() === $index + 1"
            [class.ring-transparent]="current() !== $index + 1"
            [doc]="doc()"
            [pageNumber]="$index + 1"
            [root]="scroller"
            [style.height.px]="thumbHeight(size)"
            [style.width.px]="thumbWidth"
          />
          <span class="text-muted-foreground flex items-center gap-1 text-xs">
            {{ $index + 1 }}
            @if (annotated().has($index + 1)) {
              <span class="bg-primary size-1.5 rounded-full"></span>
            }
          </span>
        </button>
      }
    </div>
  `,
  host: {
    class: 'block overflow-y-auto',
  },
})
export class VpPdfThumbnails {
  readonly doc = input.required<PDFDocumentProxy>();
  /** `[width, height]` in PDF points per page. */
  readonly sizes = input.required<readonly [number, number][]>();
  readonly current = input(1);
  readonly annotated = input<ReadonlySet<number>>(new Set());
  readonly pageLabel = input('Page');

  readonly selected = output<number>();

  protected readonly thumbWidth = THUMB_WIDTH;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly scroller = this.host.nativeElement;

  constructor() {
    effect(() => {
      const current = this.current();
      untracked(() => this.reveal(current));
    });
  }

  protected thumbHeight([width, height]: readonly [number, number]) {
    return (THUMB_WIDTH * height) / width;
  }

  private reveal(page: number) {
    this.host.nativeElement
      .querySelector(`[data-thumb="${page}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }
}
