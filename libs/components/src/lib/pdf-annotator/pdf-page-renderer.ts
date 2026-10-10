import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from 'pdfjs-dist';
import { RenderingCancelledException, TextLayer } from 'pdfjs-dist';

/**
 * Renders one PDF page into a canvas plus a selectable text layer and can
 * release both again to save memory for pages far from the viewport.
 */
export class PdfPageRenderer {
  private page: PDFPageProxy | null = null;
  private renderTask: RenderTask | null = null;
  private textLayer: TextLayer | null = null;
  private renderedScale = 0;
  private generation = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly textContainer: HTMLElement
  ) {}

  /**
   * Renders the page at `scale` (CSS pixels per PDF point). The previous
   * rendering stays visible (stretched by CSS) until the new one is done.
   */
  async render(doc: PDFDocumentProxy, pageNumber: number, scale: number) {
    if (scale === this.renderedScale && this.page) {
      return;
    }
    const generation = ++this.generation;
    this.page ??= await doc.getPage(pageNumber);
    if (generation !== this.generation) {
      return;
    }
    const page = this.page;
    const ratio = window.devicePixelRatio || 1;
    const viewport = page.getViewport({ scale: scale * ratio });

    const offscreen = document.createElement('canvas');
    offscreen.width = Math.floor(viewport.width);
    offscreen.height = Math.floor(viewport.height);

    this.renderTask?.cancel();
    this.renderTask = page.render({ canvas: offscreen, viewport });
    try {
      await this.renderTask.promise;
    } catch (error) {
      if (error instanceof RenderingCancelledException) {
        return;
      }
      throw error;
    } finally {
      if (generation === this.generation) {
        this.renderTask = null;
      }
    }
    if (generation !== this.generation) {
      return;
    }

    this.canvas.width = offscreen.width;
    this.canvas.height = offscreen.height;
    this.canvas.getContext('2d')?.drawImage(offscreen, 0, 0);
    offscreen.width = 0;
    offscreen.height = 0;
    this.renderedScale = scale;

    await this.renderText(page, scale, generation);
  }

  private async renderText(page: PDFPageProxy, scale: number, gen: number) {
    const viewport = page.getViewport({ scale });
    if (this.textLayer) {
      this.textLayer.update({ viewport });
      return;
    }
    this.textContainer.replaceChildren();
    const layer = new TextLayer({
      textContentSource: page.streamTextContent(),
      container: this.textContainer,
      viewport,
    });
    this.textLayer = layer;
    try {
      await layer.render();
    } catch {
      // cancelled because the page was released
    }
    if (gen === this.generation && this.textLayer === layer) {
      const end = document.createElement('div');
      end.className = 'endOfContent';
      this.textContainer.append(end);
    }
  }

  /** Frees the canvas memory and text layer; the page can be rendered again. */
  release() {
    this.generation++;
    this.renderTask?.cancel();
    this.renderTask = null;
    this.textLayer?.cancel();
    this.textLayer = null;
    this.textContainer.replaceChildren();
    this.canvas.width = 0;
    this.canvas.height = 0;
    this.renderedScale = 0;
    this.page?.cleanup();
    this.page = null;
  }
}
