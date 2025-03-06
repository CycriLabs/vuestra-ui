/**
 * A single data point to be rendered on the chart. Multiple data points will
 * be e.g. connected by a line.
 */
export interface DataPoint {
  /**
   * X coordinate of the data point. This is usually a timestamp.
   */
  x: number;
  /**
   * Y coordinate of the data point. This is usually a number.
   */
  y: number;
  /**
   * Optional minimum and maximum values for the data point. This is useful for
   * rendering error bars or similar.
   */
  min?: number;
  max?: number;
}

/**
 * Chart data that should be rendered.
 */
export interface ChartData {
  /**
   * Optional color of the chart data. If not provided, the default color will
   * be used.
   */
  color?: string;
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
   * X coordinate of the data point. This is usually a timestamp.
   */
  x: number;
  /**
   * Y coordinate of the data point. This is usually a number.
   */
  y: number;
  /**
   * Original data point that was scaled to this point.
   */
  origin: DataPoint;
}
