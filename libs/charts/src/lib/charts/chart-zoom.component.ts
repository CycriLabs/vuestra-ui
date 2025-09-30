import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ChartService } from './chart.service';

@Component({
  selector: 'g[eamcChartZoom]',
  template: ` <!-- Selection Rectangle -->
    @if (selecting()) {
      <svg:rect
        fill="rgba(120, 170, 250, 0.2)"
        stroke="rgba(70, 130, 230, 0.8)"
        stroke-dasharray="5,5"
        stroke-width="1"
        [attr.height]="selectionRect().height"
        [attr.width]="selectionRect().width"
        [attr.x]="selectionRect().x"
        [attr.y]="selectionRect().y"
      />
    }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartZoomComponent {
  private readonly chartService = inject(ChartService);

  readonly selecting = signal(false);
  readonly startPoint = signal({ x: 0, y: 0 });
  readonly selectionRect = signal({
    width: 0,
    height: 0,
    x: 0,
    y: 0,
  });
  readonly zoomed = signal(false);

  constructor() {
    effect(() => {
      if (this.chartService.mouseDown()) {
        untracked(() => {
          this.startSelection();
        });
      }
    });
    effect(() => {
      if (this.chartService.mouseMove()) {
        untracked(() => {
          this.calculateRectangle();
        });
      }
    });
    effect(() => {
      if (this.chartService.mouseUp()) {
        untracked(() => {
          this.resetOrZoom();
        });
      }
    });
    effect(() => {
      if (this.chartService.mouseLeave()) {
        this.toggleSelecting(false);
      }
    });
  }

  private toggleSelecting(isSelecting: boolean) {
    this.selecting.set(isSelecting);
  }

  private startSelection() {
    this.toggleSelecting(true);

    // Set start point
    const { x, y } = this.chartService.mousePosition();
    this.startPoint.set({ x, y });

    // Initialize selection rectangle
    this.selectionRect.set({
      x,
      y,
      width: 0,
      height: 0,
    });
  }

  private calculateRectangle() {
    if (!this.selecting()) {
      return;
    }

    // Get current mouse position relative to SVG
    const currentMousePosition = this.chartService.mousePosition();
    const { x: currentX, y: currentY } = currentMousePosition;

    // Calculate rectangle dimensions
    // Handle all drag directions (left-to-right, right-to-left, etc.)
    const x = Math.min(this.startPoint().x, currentX);
    const y = Math.min(this.startPoint().y, currentY);
    const width = Math.abs(currentX - this.startPoint().x);
    const height = Math.abs(currentY - this.startPoint().y);

    // Update selection rectangle
    this.selectionRect.set({ x, y, width, height });
  }

  private resetOrZoom() {
    if (!this.selecting()) {
      return;
    }

    // if the selection rect is negative, we reset the zoom
    const { x, y } = this.chartService.mousePosition();
    const { x: startX, y: startY } = this.startPoint();
    const width = x - startX;
    const height = y - startY;
    if (width < 0 || height < 0) {
      this.resetZoom();
    } else {
      // Minimum selection size to trigger zoom
      const MIN_SELECTION_SIZE = 10;
      const { width, height } = this.selectionRect();
      if (width > MIN_SELECTION_SIZE && height > MIN_SELECTION_SIZE) {
        this.zoomToSelection();
      }
    }

    this.toggleSelecting(false);
  }

  private zoomToSelection() {
    // Convert selection rectangle to data domain
    const { x, y, width, height } = this.selectionRect();

    // Get bounds of selection in data space
    // Ensure we stay within the chart area
    const padding = this.chartService.config().padding;
    const x1 = Math.max(padding.left, x);
    const y1 = Math.max(padding.bottom, y);
    const x2 = Math.min(this.chartService.width() - padding.right, x + width);
    const y2 = Math.min(this.chartService.height() - padding.top, y + height);

    // Convert to data values
    const scale = this.chartService.scale();
    const dataX1 = scale.inverseScaleX(x1);
    const dataY1 = scale.inverseScaleY(y1);
    const dataX2 = scale.inverseScaleX(x2);
    const dataY2 = scale.inverseScaleY(y2);

    // Set new domains (with some padding)
    this.chartService.xDomain.set({
      min: Math.min(dataX1, dataX2),
      max: Math.max(dataX1, dataX2),
    });

    this.chartService.yDomain.set({
      min: Math.min(dataY1, dataY2),
      max: Math.max(dataY1, dataY2),
    });

    this.zoomed.set(true);
  }

  private resetZoom() {
    // Reset to original domains
    this.chartService.xDomain.set({
      min: Math.min(...this.chartService.xValues()),
      max: Math.max(...this.chartService.xValues()),
    });
    this.chartService.yDomain.set({
      min: Math.min(...this.chartService.yValues()),
      max: Math.max(...this.chartService.yValues()),
    });

    this.zoomed.set(false);
  }
}
