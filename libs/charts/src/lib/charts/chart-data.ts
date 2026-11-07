/**
 * A single data point to be rendered on the chart. Multiple data points will
 * be e.g. connected by a line.
 */
export interface DataPoint {
  /**
   * X coordinate of the data point. This is a timestamp for line charts and
   * the index of the category for bar charts.
   */
  x: number;
  /**
   * Y coordinate of the data point. `null` renders no point or bar, lines are
   * interrupted.
   */
  y: number | null;
  /**
   * Optional color of the data point. Used for the segments of donut and pie charts;
   * if not provided, a default color is picked by index.
   */
  color?: string;
}

/**
 * Chart data that should be rendered. Line charts render one line per entry,
 * bar charts stack the entries per category, donut and pie charts render one
 * segment per data point of the first entry.
 */
export interface ChartData {
  /**
   * Optional color of the chart data. If not provided, a default color is
   * picked by index.
   */
  color?: string;
  /**
   * Optional name of the chart data, shown in the tooltip.
   */
  label?: string;
  /**
   * Fill of the bars, e.g. `hatched` to tell forecast values apart from
   * actual ones. Defaults to `solid`. Only used by bar charts.
   */
  fill?: 'solid' | 'hatched';
  /**
   * Opacity of an area below the line in the color of the series, e.g. `0.08`;
   * no area if not set. Only used by line charts.
   */
  area?: number;
  /**
   * Data points that should be rendered on the chart.
   */
  data: DataPoint[];
}

/**
 * A category of the x axis of bar charts.
 */
export interface ChartCategory {
  /**
   * Label shown on the x axis and in the tooltip.
   */
  label: string;
  /**
   * Whether there is no data for the category. Unavailable categories are
   * shown with a muted background and the `unavailableLabel` of the config
   * instead of a bar.
   */
  unavailable?: boolean;
}

/**
 * Emitted when a category of a bar chart is clicked.
 */
export interface ChartCategoryClick {
  index: number;
  category: ChartCategory;
}

/**
 * Formats a value of a series for the tooltip.
 */
export type ChartValueFormatter = (value: number, series: ChartData) => string;

/**
 * A single data point that has been scaled to fit into the chart.
 * Internal use only.
 */
export interface ScaledDataPoint {
  /**
   * X position of the data point in pixels.
   */
  x: number;
  /**
   * Y position of the data point in pixels.
   */
  y: number;
  /**
   * Original data point that was scaled to this point.
   */
  origin: ValuedDataPoint;
}

/**
 * A data point with a value.
 * Internal use only.
 */
export type ValuedDataPoint = DataPoint & { y: number };

export function hasValue(point: DataPoint): point is ValuedDataPoint {
  return point.y !== null;
}

/**
 * Resolved color and fill of a series.
 * Internal use only.
 */
export interface SeriesStyle {
  color: string;
  label?: string;
  /** Color or pattern reference the bars are filled with. */
  fill: string;
  /** Id of the hatch pattern, if the series is hatched. */
  patternId?: string;
}

/**
 * Chart data with resolved color and scaled points.
 * Internal use only.
 */
export interface ScaledSeries {
  color: string;
  label?: string;
  /** Points with a value, `null` values are left out. */
  points: ScaledDataPoint[];
  /** SVG path connecting all points, interrupted at `null` values. */
  path: string;
  /** SVG path of the area below the line, if the series has one. */
  areaPath?: string;
  /** Opacity of the area. */
  areaOpacity?: number;
}

/**
 * The data points at the x value or category closest to the mouse pointer.
 * Internal use only.
 */
export interface HoveredPoints {
  /** Data x value all points share. */
  x: number;
  /** Hovered category of bar charts. */
  category?: ChartCategory;
  points: (ScaledDataPoint & {
    color: string;
    label?: string;
    series: ChartData;
  })[];
}
