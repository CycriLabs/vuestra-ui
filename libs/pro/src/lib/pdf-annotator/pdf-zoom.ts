import { afterNextRender, Injector, WritableSignal } from '@angular/core';
import { CSS_UNITS, PAGE_PADDING, pageIndexAt, pageTops } from './pdf-geometry';
import { PdfZoomGestures } from './pdf-zoom-gestures';

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 5;
const ZOOM_STEP = 1.2;

export interface PdfZoomHost {
  zoom: WritableSignal<number>;
  sizes: () => readonly [number, number][];
  scroller: () => HTMLElement;
  injector: Injector;
}

/**
 * Zoom handling of the PDF annotator: buttons, gestures and keeping the point
 * under the cursor (or the viewport center) in place while zooming.
 */
export class PdfZoomController {
  readonly gestures = new PdfZoomGestures(
    () => this.host.zoom(),
    (zoom, x, y) => this.set(zoom, { x, y })
  );
  private applied = 1;
  private pendingAnchor: { x: number; y: number } | null = null;

  constructor(private readonly host: PdfZoomHost) {}

  zoomIn() {
    this.set(this.host.zoom() * ZOOM_STEP);
  }

  zoomOut() {
    this.set(this.host.zoom() / ZOOM_STEP);
  }

  fitWidth() {
    const widest = Math.max(0, ...this.host.sizes().map(([w]) => w));
    if (widest === 0) {
      return;
    }
    const available = this.host.scroller().clientWidth - 2 * PAGE_PADDING - 8;
    this.set(available / (widest * CSS_UNITS));
  }

  /**
   * @param anchor client coordinates that should stay in place
   */
  set(zoom: number, anchor?: { x: number; y: number }) {
    const next =
      Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom)) * 1000) / 1000;
    if (next === this.host.zoom()) {
      return;
    }
    if (anchor) {
      const rect = this.host.scroller().getBoundingClientRect();
      this.pendingAnchor = { x: anchor.x - rect.left, y: anchor.y - rect.top };
    }
    this.host.zoom.set(next);
  }

  /**
   * Called whenever the zoom changed (also from outside), before the DOM is
   * updated. Restores the anchored position after the next render.
   */
  apply(zoom: number) {
    if (zoom === this.applied) {
      return;
    }
    const el = this.host.scroller();
    const sizes = this.host.sizes();
    const anchor = this.pendingAnchor ?? {
      x: el.clientWidth / 2,
      y: el.clientHeight / 2,
    };
    this.pendingAnchor = null;
    const oldScale = this.applied * CSS_UNITS;
    const newScale = zoom * CSS_UNITS;
    this.applied = zoom;
    if (sizes.length === 0) {
      return;
    }

    const oldTops = pageTops(sizes, oldScale);
    const y = el.scrollTop + anchor.y;
    const index = pageIndexAt(oldTops, y);
    const fraction = (y - oldTops[index]) / (sizes[index][1] * oldScale);
    const fx = (el.scrollLeft + anchor.x) / Math.max(1, el.scrollWidth);

    afterNextRender(
      () => {
        const newTops = pageTops(sizes, newScale);
        el.scrollTop =
          newTops[index] + fraction * sizes[index][1] * newScale - anchor.y;
        el.scrollLeft = fx * el.scrollWidth - anchor.x;
      },
      { injector: this.host.injector }
    );
  }
}
