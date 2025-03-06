import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { ChartConfig } from './chart-config';
import { ChartData, ScaledDataPoint } from './chart-data';

@Component({
  imports: [DatePipe],
  selector: 'eamc-chart',
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartComponent {
  config = input<ChartConfig>({ type: 'line' });
  data = input<ChartData[]>([]);
  width = input(800);
  height = input(500);

  margin = { top: 20, right: 20, bottom: 20, left: 20 };

  chartWidth = computed(
    () => this.width() - this.margin.left - this.margin.right
  );
  chartHeight = computed(
    () => this.height() - this.margin.top - this.margin.bottom
  );

  // TODO: here we may have multiple rows
  chartData = computed(() => (this.data() || [{ data: [] }])[0].data);

  xValues = computed(() => this.chartData().map(d => d.x));
  yValues = computed(() => this.chartData().map(d => d.y));

  xDomain = linkedSignal({
    source: this.xValues,
    computation: () => ({
      min: Math.min(...this.xValues()),
      max: Math.max(...this.xValues()),
    }),
  });
  // TODO: better default values needed
  yDomain = linkedSignal({
    source: this.yValues,
    computation: () => ({
      min: Math.min(...this.yValues(), 0),
      max: Math.max(...this.yValues(), 100),
    }),
  });
  scale = computed(() => ({
    xScale: (x: number): number =>
      this.margin.left +
      ((x - this.xDomain().min) / (this.xDomain().max - this.xDomain().min)) *
        this.chartWidth(),
    yScale: (y: number): number =>
      this.height() -
      this.margin.bottom -
      ((y - this.yDomain().min) / (this.yDomain().max - this.yDomain().min)) *
        this.chartHeight(),
    inverseScaleX: (x: number): number =>
      this.xDomain().min +
      ((x - this.margin.right) / (this.width() - 2 * this.margin.right)) *
        (this.xDomain().max - this.xDomain().min),
    inverseScaleY: (y: number): number =>
      this.yDomain().min +
      ((this.height() - this.margin.top - y) /
        (this.height() - 2 * this.margin.top)) *
        (this.yDomain().max - this.yDomain().min),
  }));

  xAxisTicks = computed(() => {
    const xAxisTicks = [];
    const xRange = this.xDomain().max - this.xDomain().min;
    const xStep = Math.ceil(xRange / 10);
    for (
      let i = Math.ceil(this.xDomain().min);
      i <= this.xDomain().max;
      i += xStep
    ) {
      xAxisTicks.push({
        text: i,
        x: this.scale().xScale(i),
        y: this.margin.left - 5,
        id: i,
      });
    }
    return xAxisTicks;
  });
  yAxisTicks = computed(() => {
    const yAxisTicks = [];
    const yRange = this.yDomain().max - this.yDomain().min;
    const yStep = Math.ceil(yRange / 10);
    for (
      let i = Math.ceil(this.yDomain().min);
      i <= this.yDomain().max;
      i += yStep
    ) {
      yAxisTicks.push({
        text: i,
        x: this.margin.left - 5,
        y: this.scale().yScale(i),
        id: i,
      });
    }
    return yAxisTicks;
  });

  scaledPoints = computed<ScaledDataPoint[]>(() =>
    this.chartData().map(point => ({
      x: this.scale().xScale(point.x),
      y: this.scale().yScale(point.y),
      origin: point,
    }))
  );
  pathData = computed(() =>
    this.scaledPoints()
      .map((point, i) => `${i === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' ')
  );

  chartSvgElement = viewChild.required<ElementRef<SVGElement>>('chart');
  selecting = signal(false);
  startPoint = signal({ x: 0, y: 0 });
  selectionRect = signal({
    width: 0,
    height: 0,
    x: 0,
    y: 0,
  });
  zoomed = signal(false);

  showCrosshair = signal(false);
  mousePosition = signal({ x: 0, y: 0 });

  highlightedPoint = signal<ScaledDataPoint | null>(null);

  /**
   * Calculate x & y coordinates of the mouse pointer relative to the SVG element.
   *
   * @param event mouse event
   * @returns x & y coordinates of the mouse pointer relative to the SVG element
   */
  calculateMouseSvgCoordinates(event: MouseEvent): { x: number; y: number } {
    const svgRect =
      this.chartSvgElement().nativeElement.getBoundingClientRect();
    return {
      x: event.clientX - svgRect.left,
      y: event.clientY - svgRect.top,
    };
  }

  isMouseOverChart(): boolean {
    const { x, y } = this.mousePosition();
    if (
      x < this.margin.left ||
      x > this.width() - this.margin.right ||
      y < this.margin.top ||
      y > this.height() - this.margin.bottom
    ) {
      return false;
    }
    return true;
  }

  onMouseDown(event: MouseEvent) {
    this.toggleSelecting(true);

    // Set start point
    const { x, y } = this.calculateMouseSvgCoordinates(event);
    this.startPoint.set({ x, y });

    // Initialize selection rectangle
    this.selectionRect.set({
      x: this.startPoint().x,
      y: this.startPoint().y,
      width: 0,
      height: 0,
    });
  }

  onMouseMove(event: MouseEvent) {
    // Update mouse position for crosshair
    const currentMousePosition = this.calculateMouseSvgCoordinates(event);
    this.mousePosition.set(currentMousePosition);

    // Find the closest data point
    this.findClosestDataPoint();

    if (!this.selecting()) {
      return;
    }

    // Get current mouse position relative to SVG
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

  onMouseUp(event: MouseEvent) {
    if (this.selecting()) {
      const { x, y } = this.calculateMouseSvgCoordinates(event);

      // if the selection rect is negative, we reset the zoom
      const width = x - this.startPoint().x;
      const height = y - this.startPoint().y;
      if (width < 0 || height < 0) {
        this.resetZoom();
      } else {
        // Minimum selection size to trigger zoom
        const MIN_SELECTION_SIZE = 10;

        if (
          this.selectionRect().width > MIN_SELECTION_SIZE &&
          this.selectionRect().height > MIN_SELECTION_SIZE
        ) {
          this.zoomToSelection();
        }
      }

      this.toggleSelecting(false);
    }
  }

  onMouseEnter() {
    this.showCrosshair.set(true);
  }

  onMouseLeave() {
    this.showCrosshair.set(false);
    // Also end selection if mouse leaves SVG area
    this.toggleSelecting(false);
    // Clear highlighted point
    this.highlightedPoint.set(null);
  }

  toggleSelecting(isSelecting: boolean) {
    this.selecting.set(isSelecting);
  }

  zoomToSelection() {
    // Convert selection rectangle to data domain
    const { x, y, width, height } = this.selectionRect();

    // Get bounds of selection in data space
    // Ensure we stay within the chart area
    const x1 = Math.max(this.margin.left, x);
    const y1 = Math.max(this.margin.bottom, y);
    const x2 = Math.min(this.width() - this.margin.right, x + width);
    const y2 = Math.min(this.height() - this.margin.top, y + height);

    // Convert to data values
    const dataX1 = this.scale().inverseScaleX(x1);
    const dataY1 = this.scale().inverseScaleY(y1);
    const dataX2 = this.scale().inverseScaleX(x2);
    const dataY2 = this.scale().inverseScaleY(y2);

    // Set new domains (with some padding)
    this.xDomain.set({
      min: Math.min(dataX1, dataX2),
      max: Math.max(dataX1, dataX2),
    });

    this.yDomain.set({
      min: Math.min(dataY1, dataY2),
      max: Math.max(dataY1, dataY2),
    });

    this.zoomed.set(true);
  }

  resetZoom() {
    // Reset to original domains
    this.xDomain.set({
      min: Math.min(...this.xValues()),
      max: Math.max(...this.xValues()),
    });
    this.yDomain.set({
      min: Math.min(...this.yValues()),
      max: Math.max(...this.yValues()),
    });

    this.zoomed.set(false);
  }

  findClosestDataPoint() {
    // Only find closest point if mouse is within chart area
    if (!this.isMouseOverChart()) {
      this.highlightedPoint.set(null);
      return;
    }

    const { x } = this.mousePosition();

    // Find the closest point
    let closestPoint: ScaledDataPoint | null = null;
    let minDistance = Infinity;

    this.scaledPoints().forEach(point => {
      // Calculate distance
      const distance = Math.abs(point.x - x);

      // Update closest point if this is closer
      if (distance < minDistance) {
        minDistance = distance;
        closestPoint = point;
      }
    });

    // Set highlighted point if close enough (adjust threshold as needed)
    this.highlightedPoint.set(minDistance < 5 ? closestPoint : null);
  }
}
