import { Signal } from '@angular/core';
import { ChartConfig } from './chart-config';
import { ChartData } from './chart-data';

/**
 * Inputs of the chart component the `ChartService` derives its state from.
 * Internal use only.
 */
export interface ChartHost {
  readonly config: Signal<Required<ChartConfig>>;
  readonly data: Signal<ChartData[]>;
  readonly width: Signal<number>;
  readonly height: Signal<number>;
}
