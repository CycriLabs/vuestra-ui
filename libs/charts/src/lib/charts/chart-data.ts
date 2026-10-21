/**
 * A single data point to be rendered on the chart. Multiple data points will
 * be e.g. connected by a line.
 */
export interface DataPoint {
  /**
   * X coordinate of the data point. This is a timestamp for line charts.
   */
  x: number;
  /**
   * Y coordinate of the data point. This is usually a number.
   */
  y: number;
  /**
   * Optional color of the data point. Used for the segments of donut charts;
   * if not provided, a default color is picked by index.
   */
  color?: string;
}

/**
 * Chart data that should be rendered. Line charts render one line per entry,
 * donut charts render one segment per data point of the first entry.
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
   * Data points that should be rendered on the chart.
   */
  data: DataPoint[];
}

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
  origin: DataPoint;
}

/**
 * Chart data with resolved color and scaled points.
 * Internal use only.
 */
export interface ScaledSeries {
  color: string;
  label?: string;
  points: ScaledDataPoint[];
  /** SVG path connecting all points. */
  path: string;
}

/**
 * The data points at the x value closest to the mouse pointer.
 * Internal use only.
 */
export interface HoveredPoints {
  /** Data x value all points share. */
  x: number;
  points: (ScaledDataPoint & { color: string; label?: string })[];
}
