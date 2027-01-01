import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import type {
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
  RenderTask,
} from 'pdfjs-dist';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import { VpPdfError } from '../pdf-error/pdf-error';
import { supportsPdf } from '../pdf-worker/pdf-browser-support';
import { pdfWorkerSrc } from '../pdf-worker/pdf-worker-src';

type PdfEditorState = 'loading' | 'ready' | 'error' | 'unsupported';

@Component({
  selector: 'vp-pdf-editor',
  imports: [TranslocoDirective, Icon, VpPdfError],
  template: `
    @switch (state()) {
      @case ('loading') {
        <div
          *transloco="let t; prefix: 'pdfAnnotator'"
          class="text-muted-foreground flex items-center justify-center gap-2 p-6 text-sm"
        >
          <vx-icon class="animate-spin" size="s">progress_activity</vx-icon>
          {{ t('loading') }}
        </div>
      }
      @case ('ready') {
        <div>
          <button (click)="previous()">Previous</button>
          <button (click)="next()">Next</button>
          <span>
            Page: <span>{{ currentPage() }}</span> /
            <span>{{ pageCount() }}</span>
          </span>
        </div>
      }
      @default {
        <vp-pdf-error
          retryable
          [unsupported]="state() === 'unsupported'"
          (retry)="load()"
        />
      }
    }

    <canvas #pdf [class.hidden]="state() !== 'ready'"></canvas>
  `,
})
export class VpPdfEditor {
  /** URL of the PDF, e.g. an object URL. */
  readonly src = input.required<string>();

  private readonly pdfCanvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('pdf');

  private loadingTask: PDFDocumentLoadingTask | null = null;
  private renderTask: RenderTask | null = null;
  private pdf: PDFDocumentProxy | null = null;
  /** Identifies the latest load or page change, older ones are ignored. */
  private latestRun = 0;
  protected readonly state = signal<PdfEditorState>('loading');
  protected readonly currentPage = signal<number>(1);
  protected readonly pageCount = signal<number>(0);

  constructor() {
    GlobalWorkerOptions.workerSrc = pdfWorkerSrc();

    effect(() => {
      if (this.src()) {
        untracked(() => void this.load());
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.latestRun++;
      void this.loadingTask?.destroy();
    });
  }

  protected async load() {
    if (!supportsPdf()) {
      this.state.set('unsupported');
      return;
    }
    this.state.set('loading');
    void this.loadingTask?.destroy();
    await this.run(async isLatest => {
      // pdf.js expects the URL as parameter object, a plain string is rejected
      this.loadingTask = getDocument({ url: this.src() });
      const pdf = await this.loadingTask.promise;
      if (!isLatest()) {
        return;
      }
      this.pdf = pdf;
      this.pageCount.set(pdf.numPages);
      this.currentPage.set(1);
      await this.renderPage(pdf, 1, isLatest);
    });
  }

  protected async next() {
    if (this.currentPage() < this.pageCount()) {
      await this.goToPage(this.currentPage() + 1);
    }
  }

  protected async previous() {
    if (this.currentPage() > 1) {
      await this.goToPage(this.currentPage() - 1);
    }
  }

  private async goToPage(pageNumber: number) {
    const pdf = this.pdf;
    if (pdf) {
      this.currentPage.set(pageNumber);
      await this.run(isLatest => this.renderPage(pdf, pageNumber, isLatest));
    }
  }

  /** Runs a load or page change and shows its result, unless it is outdated. */
  private async run(action: (isLatest: () => boolean) => Promise<void>) {
    const id = ++this.latestRun;
    const isLatest = () => id === this.latestRun;
    let state: PdfEditorState = 'ready';
    try {
      await action(isLatest);
    } catch {
      state = 'error';
    }
    if (isLatest()) {
      this.state.set(state);
    }
  }

  private async renderPage(
    pdf: PDFDocumentProxy,
    pageNumber: number,
    isLatest: () => boolean
  ) {
    const page = await pdf.getPage(pageNumber);
    if (!isLatest()) {
      return;
    }
    // pdf.js refuses to draw on a canvas that is still in use
    this.renderTask?.cancel();

    const viewport = page.getViewport({ scale: 1 });
    const canvas = this.pdfCanvas().nativeElement;
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    this.renderTask = page.render({ canvas, viewport });
    await this.renderTask.promise;
  }
}
