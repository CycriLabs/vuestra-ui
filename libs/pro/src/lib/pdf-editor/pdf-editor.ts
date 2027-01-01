import {
  Component,
  effect,
  ElementRef,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { getDocument, GlobalWorkerOptions, PDFDocumentProxy } from 'pdfjs-dist';
import { pdfWorkerSrc } from '../pdf-worker/pdf-worker-src';

@Component({
  selector: 'vp-pdf-editor',
  template: ` <div>
      <button (click)="previous()">Previous</button>
      <button (click)="next()">Next</button>
      <span>
        Page: <span>{{ currentPage() }}</span> / <span>{{ pageCount() }}</span>
      </span>
    </div>

    <canvas #pdf></canvas>`,
})
export class VpPdfEditor {
  /** URL of the PDF, e.g. an object URL. */
  readonly src = input.required<string>();

  private readonly pdfCanvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('pdf');

  private pdf: PDFDocumentProxy | null = null;
  protected readonly currentPage = signal<number>(1);
  protected readonly pageCount = signal<number>(0);

  constructor() {
    GlobalWorkerOptions.workerSrc = pdfWorkerSrc();

    effect(() => {
      if (this.src()) {
        untracked(() => this.render());
      }
    });
  }

  private async render() {
    // pdf.js expects the URL as parameter object, a plain string is rejected
    const loadingTask = getDocument({ url: this.src() });

    this.pdf = await loadingTask.promise;

    this.pageCount.set(this.pdf.numPages);
    this.currentPage.set(1);
    await this.renderPage(this.currentPage());
  }

  private async renderPage(pageNumber: number) {
    // Load the first page.
    const page = await this.pdf!.getPage(pageNumber);
    const scale = 1;
    const viewport = page.getViewport({ scale });

    const canvas = this.pdfCanvas().nativeElement;
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    // Render the page into the canvas.
    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    } as any;
    await page.render(renderContext).promise;
  }

  protected async next() {
    if (this.currentPage() < this.pageCount()) {
      this.currentPage.update(n => n + 1);
      await this.renderPage(this.currentPage());
    }
  }

  protected async previous() {
    if (this.currentPage() > 1) {
      this.currentPage.update(n => n - 1);
      await this.renderPage(this.currentPage());
    }
  }
}
