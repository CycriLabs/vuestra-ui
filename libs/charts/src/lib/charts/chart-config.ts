import { DateFormatOptions, NumberFormatOptions } from '@eam-js/core/l10n';

export interface ChartConfig {
  type: 'line' | 'donut';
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
  /** Number format of the y-axis ticks and the tooltip values. */
  yAxisFormat?: NumberFormatOptions;
  /** Date format of the x value in the tooltip, e.g. `{ dateStyle: 'medium' }` for daily data. */
  tooltipFormat?: DateFormatOptions;
  /** Label shown below the total in the center of donut charts. */
  centerLabel?: string;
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
  yAxisFormat: {},
  tooltipFormat: { dateStyle: 'medium', timeStyle: 'short' },
  centerLabel: '',
  padding: {
    top: 20,
    right: 20,
    bottom: 20,
    left: 20,
  },
};

/** Donut charts have no axes, so everything axis related is off by default. */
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

export function mergeWithDefault(config: ChartConfig): Required<ChartConfig> {
  return {
    ...DEFAULT_CONFIG,
    ...(config.type === 'donut' ? DONUT_DEFAULTS : {}),
    ...config,
    padding: {
      ...DEFAULT_CONFIG.padding,
      ...config.padding,
    },
  };
}
