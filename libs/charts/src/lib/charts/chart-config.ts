export interface ChartConfig {
  type: 'line';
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
  padding: {
    top: 20,
    right: 20,
    bottom: 20,
    left: 20,
  },
};

export function mergeWithDefault(config: ChartConfig): Required<ChartConfig> {
  return {
    ...DEFAULT_CONFIG,
    ...config,
    padding: {
      ...DEFAULT_CONFIG.padding,
      ...config.padding,
    },
  };
}
