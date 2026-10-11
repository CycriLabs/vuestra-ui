import { DateFormatOptions } from '@eam-js/core/l10n';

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
}

const DEFAULT_DONUT_CONFIG: Required<ChartConfig> = {
  type: 'donut',
  enableBackground: true,
  backgroundColor: 'white',
  enableCrosshair: false,
  enableZoom: false,
  enableXGrid: false,
  enableYGrid: false,
  enableXAxis: false,
  enableYAxis: false,
  enableXAxisTicks: false,
  enableYAxisTicks: false,
  xAxisFormat: { hour: '2-digit', minute: '2-digit' },
  padding: {
    top: 20,
    right: 20,
    bottom: 20,
    left: 20,
  },
};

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
  padding: {
    top: 20,
    right: 20,
    bottom: 20,
    left: 20,
  },
};

export function mergeWithDefault(config: ChartConfig): Required<ChartConfig> {
  if (config.type == 'donut') {
    return {
      ...DEFAULT_DONUT_CONFIG,
      ...config,
      padding: {
        ...DEFAULT_DONUT_CONFIG.padding,
        ...config.padding,
      },
    };
  }

  return {
    ...DEFAULT_CONFIG,
    ...config,
    padding: {
      ...DEFAULT_CONFIG.padding,
      ...config.padding,
    },
  };
}
