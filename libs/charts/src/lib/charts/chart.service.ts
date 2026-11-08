import { computed, linkedSignal, signal } from '@angular/core';
import {
  categoryAt,
  categoryTicks,
  categoryValues,
  hoveredCategory,
  stackBars,
  stackedExtent,
  unavailableBands,
} from './chart-bar';
import { HoveredPoints, ScaledSeries, hasValue } from './chart-data';
import { donutSegments, isRound } from './chart-donut';
import { ChartHost } from './chart-host';
import { hoveredLine, lineSeries } from './chart-line';
import { getDefaultColor, seriesStyles } from './chart-series';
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
  readonly categories: ChartHost['categories'];
  readonly tooltipFormatter: ChartHost['tooltipFormatter'];

  constructor(host: ChartHost) {
    this.config = host.config;
    this.data = host.data;
    this.width = host.width;
    this.height = host.height;
    this.categories = host.categories;
    this.tooltipFormatter = host.tooltipFormatter;
  }

  /** Unique prefix of the SVG ids, as multiple charts can share a page. */
  private readonly id = `vc-chart-${nextId++}`;
  readonly clipPathId = `${this.id}-clip`;

  private readonly isBar = computed(() => this.config().type === 'bar');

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

  /** Values of each series per category, for bar charts. */
  private readonly barValues = computed(() =>
    categoryValues(this.data(), this.categories().length)
  );

  private readonly dataDomain = computed<Zoom>(() => {
    const x = this.isBar()
      ? // One unit per category, so that category `i` spans `[i, i + 1]`
        { min: 0, max: Math.max(1, this.categories().length) }
      : extent(this.points().map(point => point.x));
    const y = this.isBar()
      ? stackedExtent(this.barValues(), this.categories())
      : extent(this.points().map(point => point.y));
    const yDomain = includeZero(y ?? { min: 0, max: 1 });
    return {
      x: x ? padDegenerate(x, DEGENERATE_TIME_PADDING) : { min: 0, max: 1 },
      y: niceDomain(
        // bars of zero sit on the axis instead of in the middle of the chart
        this.isBar() && yDomain.min === 0 && yDomain.max === 0
          ? { min: 0, max: 1 }
          : padDegenerate(yDomain, 1),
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

  readonly xAxisTicks = computed<
    { value: number; label?: string; x: number; y: number }[]
  >(() => {
    const y = this.plot().bottom + 20;
    if (this.isBar()) {
      return categoryTicks(this.categories(), this.xScale(), y);
    }
    if (!this.hasPoints()) {
      return [];
    }
    const { scale } = this.xScale();
    return timeTicks(
      this.xDomain(),
      this.xTickCount(),
      this.config().xAxisMinTickInterval
    ).map(value => ({
      value,
      x: scale(value),
      y,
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

  readonly seriesStyles = computed(() => seriesStyles(this.data(), this.id));

  readonly series = computed<ScaledSeries[]>(() =>
    this.data().map((series, index) =>
      lineSeries(
        series,
        this.seriesStyles()[index],
        this.xScale(),
        this.yScale(),
        this.plot().bottom
      )
    )
  );

  readonly bars = computed(() =>
    this.isBar()
      ? stackBars(
          this.barValues(),
          this.categories(),
          this.xScale(),
          this.yScale()
        )
      : []
  );
  readonly unavailableBands = computed(() =>
    this.isBar()
      ? unavailableBands(
          this.categories(),
          this.xScale(),
          this.config().unavailableLabel
        )
      : []
  );

  readonly donutSegments = computed(() => {
    const { type } = this.config();
    return isRound(type)
      ? donutSegments(this.donutValues(), this.plot(), type, getDefaultColor)
      : [];
  });
  /** Donut and pie charts render the positive data points of the first data set. */
  private readonly donutValues = computed(() =>
    (this.data()[0]?.data ?? []).filter(hasValue).filter(point => point.y > 0)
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

  /** Category selected with the keyboard, for bar charts. */
  readonly focusedCategory = linkedSignal<unknown, number | null>({
    source: () => this.categories(),
    computation: () => null,
  });

  /** Category below the pointer, or the focused one without pointer. */
  readonly hoveredCategory = computed(() => {
    const pointer = this.pointer();
    return pointer ? this.categoryAt(pointer) : this.focusedCategory();
  });

  /** Center of the focused category, the tooltip is anchored at without pointer. */
  readonly focusAnchor = computed<Point | null>(() => {
    const index = this.focusedCategory();
    return index === null
      ? null
      : { x: this.xScale().scale(index + 0.5), y: this.plot().top };
  });

  /**
   * Data points at the x value closest to the pointer for line charts, or in
   * the hovered category for bar charts.
   */
  readonly hovered = computed<HoveredPoints | null>(() => {
    if (this.isBar()) {
      const index = this.hoveredCategory();
      return index === null
        ? null
        : hoveredCategory(index, this.categories(), this.barValues(), {
            styles: this.seriesStyles(),
            data: this.data(),
            x: this.xScale(),
            y: this.yScale(),
          });
    }
    const pointer = this.pointer();
    return this.config().type === 'line' && pointer && this.isOverPlot(pointer)
      ? hoveredLine(pointer.x, this.data(), this.series(), this.xDomain())
      : null;
  });

  /** Focuses the category at the given index, clamped to the categories. */
  focusCategory(index: number) {
    const count = this.categories().length;
    if (this.isBar() && count > 0) {
      this.focusedCategory.set(Math.min(Math.max(index, 0), count - 1));
    }
  }

  /** Moves the focus by the given number of categories. */
  moveFocus(offset: number) {
    const focused = this.focusedCategory();
    this.focusCategory(
      focused === null
        ? offset > 0
          ? 0
          : this.categories().length - 1
        : focused + offset
    );
  }

  /** Index of the category at the given point, for bar charts. */
  categoryAt(point: Point): number | null {
    return this.isBar() && this.isOverPlot(point)
      ? categoryAt(point.x, this.categories(), this.xScale())
      : null;
  }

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
    // Categorical axes can not be zoomed
    if (
      this.config().type === 'line' &&
      this.config().enableZoom &&
      this.isOverPlot(point)
    ) {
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
