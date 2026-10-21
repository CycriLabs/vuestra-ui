import { computed, linkedSignal, signal } from '@angular/core';
import { DataPoint, HoveredPoints, ScaledSeries } from './chart-data';
import { donutSegments } from './chart-donut';
import { ChartHost } from './chart-host';
import {
  DEGENERATE_TIME_PADDING,
  Domain,
  extent,
  includeZero,
  linearScale,
  linearTicks,
  niceDomain,
  padDegenerate,
  timeTicks,
} from './chart-scale';

const colors = [
  '#2196F3',
  '#4CAF50',
  '#FF9800',
  '#F44336',
  '#9C27B0',
  '#00BCD4',
  '#8BC34A',
  '#FFC107',
  '#E91E63',
  '#3F51B5',
];
function getDefaultColor(index: number): string {
  return colors[index % colors.length];
}

/** Approximate distance between x-axis ticks in pixels. */
const X_TICK_SPACING = 100;
/** Approximate distance between y-axis ticks in pixels. */
const Y_TICK_SPACING = 50;
/** Minimum width and height of a selection to trigger a zoom. */
const MIN_SELECTION_SIZE = 10;

export interface Point {
  x: number;
  y: number;
}

export interface Selection {
  start: Point;
  end: Point;
}

interface Zoom {
  x: Domain;
  y: Domain;
}

let nextId = 0;

/**
 * State shared by the chart component and its parts. Created by the chart
 * component from its inputs and provided to its children.
 */
export class ChartService {
  readonly config: ChartHost['config'];
  readonly data: ChartHost['data'];
  readonly width: ChartHost['width'];
  readonly height: ChartHost['height'];

  constructor(host: ChartHost) {
    this.config = host.config;
    this.data = host.data;
    this.width = host.width;
    this.height = host.height;
  }

  /** Unique id of the clip path, as multiple charts can share a page. */
  readonly clipPathId = `eamc-chart-clip-${nextId++}`;

  /** Pixel bounds of the area the data is plotted in. */
  readonly plot = computed(() => {
    const { padding } = this.config();
    const left = padding.left;
    const top = padding.top;
    const right = Math.max(left, this.width() - padding.right);
    const bottom = Math.max(top, this.height() - padding.bottom);
    return {
      left,
      top,
      right,
      bottom,
      width: right - left,
      height: bottom - top,
    };
  });

  private readonly points = computed(() =>
    this.data().flatMap(series => series.data)
  );
  readonly hasPoints = computed(() => this.points().length > 0);

  private readonly dataDomain = computed<Zoom>(() => {
    const x = extent(this.points().map(point => point.x));
    const y = extent(this.points().map(point => point.y));
    return {
      x: x ? padDegenerate(x, DEGENERATE_TIME_PADDING) : { min: 0, max: 1 },
      y: niceDomain(
        padDegenerate(includeZero(y ?? { min: 0, max: 1 }), 1),
        this.yTickCount()
      ),
    };
  });

  /** Domains selected by zooming, reset whenever the data changes. */
  readonly zoom = linkedSignal<unknown, Zoom | null>({
    source: () => this.data(),
    computation: () => null,
  });
  readonly isZoomed = computed(() => this.zoom() !== null);

  readonly xDomain = computed(() => this.zoom()?.x ?? this.dataDomain().x);
  readonly yDomain = computed(() => this.zoom()?.y ?? this.dataDomain().y);

  readonly xScale = computed(() =>
    linearScale(this.xDomain(), [this.plot().left, this.plot().right])
  );
  readonly yScale = computed(() =>
    linearScale(this.yDomain(), [this.plot().bottom, this.plot().top])
  );

  private readonly xTickCount = computed(() =>
    Math.max(2, Math.floor(this.plot().width / X_TICK_SPACING))
  );
  private readonly yTickCount = computed(() =>
    Math.max(2, Math.floor(this.plot().height / Y_TICK_SPACING))
  );

  readonly xAxisTicks = computed(() => {
    if (!this.hasPoints()) {
      return [];
    }
    const { scale } = this.xScale();
    return timeTicks(this.xDomain(), this.xTickCount()).map(value => ({
      value,
      x: scale(value),
      y: this.plot().bottom + 20,
    }));
  });
  readonly yAxisTicks = computed(() => {
    const { scale } = this.yScale();
    return linearTicks(this.yDomain(), this.yTickCount()).map(value => ({
      value,
      x: this.plot().left - 5,
      y: scale(value),
    }));
  });

  readonly series = computed<ScaledSeries[]>(() => {
    const { scale: xScale } = this.xScale();
    const { scale: yScale } = this.yScale();
    return this.data().map((series, index) => {
      const points = series.data.map(point => ({
        x: xScale(point.x),
        y: yScale(point.y),
        origin: point,
      }));
      return {
        color: series.color || getDefaultColor(index),
        label: series.label,
        points,
        path: points
          .map((point, i) => `${i === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
          .join(' '),
      };
    });
  });

  readonly donutSegments = computed(() =>
    this.config().type === 'donut'
      ? donutSegments(this.donutValues(), this.plot(), getDefaultColor)
      : []
  );
  /** Donut charts render the positive data points of the first data set. */
  private readonly donutValues = computed(() =>
    (this.data()[0]?.data ?? []).filter(point => point.y > 0)
  );
  readonly donutTotal = computed(() =>
    this.donutValues().reduce((sum, point) => sum + point.y, 0)
  );

  /** Mouse position relative to the SVG element, `null` if outside of it. */
  readonly pointer = signal<Point | null>(null);
  /** Rectangle currently being dragged to zoom. */
  readonly selection = signal<Selection | null>(null);

  readonly isPointerOverPlot = computed(() => {
    const pointer = this.pointer();
    return pointer !== null && this.isOverPlot(pointer);
  });

  /** Data points at the x value closest to the pointer, for line charts. */
  readonly hovered = computed<HoveredPoints | null>(() => {
    const pointer = this.pointer();
    if (
      this.config().type !== 'line' ||
      !pointer ||
      !this.isOverPlot(pointer)
    ) {
      return null;
    }

    const { min, max } = this.xDomain();
    let closest: DataPoint | null = null;
    let minDistance = Infinity;
    const { scale } = this.xScale();
    for (const point of this.points()) {
      const distance = Math.abs(scale(point.x) - pointer.x);
      if (point.x >= min && point.x <= max && distance < minDistance) {
        minDistance = distance;
        closest = point;
      }
    }
    if (!closest) {
      return null;
    }

    const x = closest.x;
    return {
      x,
      points: this.series().flatMap(({ color, label, points }) =>
        points
          .filter(point => point.origin.x === x)
          .map(point => ({ ...point, color, label }))
      ),
    };
  });

  pointerMove(point: Point) {
    this.pointer.set(point);
    const selection = this.selection();
    if (selection) {
      this.selection.set({ ...selection, end: point });
    }
  }

  pointerLeave() {
    this.pointer.set(null);
    this.selection.set(null);
  }

  pointerDown(point: Point) {
    if (this.config().enableZoom && this.isOverPlot(point)) {
      this.selection.set({ start: point, end: point });
    }
  }

  pointerUp(point: Point) {
    const selection = this.selection();
    if (!selection) {
      return;
    }
    this.selection.set(null);

    // Dragging towards the top left resets the zoom
    const { start } = selection;
    if (point.x < start.x || point.y < start.y) {
      this.zoom.set(null);
      return;
    }

    if (
      point.x - start.x > MIN_SELECTION_SIZE &&
      point.y - start.y > MIN_SELECTION_SIZE
    ) {
      this.zoomTo(start, point);
    }
  }

  private zoomTo(start: Point, end: Point) {
    // Stay within the plot area
    const plot = this.plot();
    const x1 = Math.max(plot.left, start.x);
    const x2 = Math.min(plot.right, end.x);
    const y1 = Math.max(plot.top, start.y);
    const y2 = Math.min(plot.bottom, end.y);

    const { invert: invertX } = this.xScale();
    const { invert: invertY } = this.yScale();
    this.zoom.set({
      x: { min: invertX(x1), max: invertX(x2) },
      // the y scale is inverted, the bottom pixel is the minimum
      y: { min: invertY(y2), max: invertY(y1) },
    });
  }

  private isOverPlot({ x, y }: Point): boolean {
    const plot = this.plot();
    return (
      x >= plot.left && x <= plot.right && y >= plot.top && y <= plot.bottom
    );
  }
}
