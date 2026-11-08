import { DateFormatOptions, NumberFormatOptions } from '@vuestra/core/l10n';

export interface ChartConfig {
  type: 'line' | 'bar' | 'donut' | 'pie';
  padding?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  enableBackground?: boolean;
  backgroundColor?: string;
  enableCrosshair?: boolean;
  enableZoom?: boolean;
  enableXGrid?: boolean;
  enableYGrid?: boolean;
  enableXAxis?: boolean;
  enableYAxis?: boolean;
  enableXAxisTicks?: boolean;
  enableYAxisTicks?: boolean;
  /** Date format of the x-axis ticks, e.g. `{ month: 'short', day: 'numeric' }` for daily data. */
  xAxisFormat?: DateFormatOptions;
  /**
   * Smallest distance of the x-axis ticks of line charts in milliseconds,
   * e.g. a day for daily data, so short ranges do not repeat a day; none if 0.
   */
  xAxisMinTickInterval?: number;
  /** Number format of the y-axis ticks and the tooltip values. */
  yAxisFormat?: NumberFormatOptions;
  /** Date format of the x value in the tooltip, e.g. `{ dateStyle: 'medium' }` for daily data. */
  tooltipFormat?: DateFormatOptions;
  /** Label shown below the total in the center of donut charts. */
  centerLabel?: string;
  /** Label shown for unavailable categories of bar charts, e.g. `No data`. */
  unavailableLabel?: string;
  /**
   * Label of the sum of all values shown below the values in the tooltip of
   * bar charts, e.g. `Total`; no sum is shown if empty.
   */
  tooltipTotalLabel?: string;
}

export const DEFAULT_CONFIG: Required<ChartConfig> = {
  type: 'line',
  enableBackground: false,
  backgroundColor: 'white',
  enableCrosshair: true,
  enableZoom: true,
  enableXGrid: true,
  enableYGrid: true,
  enableXAxis: true,
  enableYAxis: true,
  enableXAxisTicks: true,
  enableYAxisTicks: true,
  xAxisFormat: { hour: '2-digit', minute: '2-digit' },
  xAxisMinTickInterval: 0,
  yAxisFormat: {},
  tooltipFormat: { dateStyle: 'medium', timeStyle: 'short' },
  centerLabel: '',
  unavailableLabel: '',
  tooltipTotalLabel: '',
  padding: {
    top: 20,
    right: 20,
    bottom: 20,
    left: 20,
  },
};

/** Donut and pie charts have no axes, so everything axis related is off by default. */
const DONUT_DEFAULTS: Partial<ChartConfig> = {
  enableBackground: true,
  enableCrosshair: false,
  enableZoom: false,
  enableXGrid: false,
  enableYGrid: false,
  enableXAxis: false,
  enableYAxis: false,
  enableXAxisTicks: false,
  enableYAxisTicks: false,
};

/** Bar charts have a categorical x axis, which can not be zoomed. */
const BAR_DEFAULTS: Partial<ChartConfig> = {
  enableZoom: false,
  enableXGrid: false,
};

const TYPE_DEFAULTS: Record<ChartConfig['type'], Partial<ChartConfig>> = {
  line: {},
  bar: BAR_DEFAULTS,
  donut: DONUT_DEFAULTS,
  pie: DONUT_DEFAULTS,
};

export function mergeWithDefault(config: ChartConfig): Required<ChartConfig> {
  return {
    ...DEFAULT_CONFIG,
    ...TYPE_DEFAULTS[config.type],
    ...config,
    padding: {
      ...DEFAULT_CONFIG.padding,
      ...config.padding,
    },
  };
}
