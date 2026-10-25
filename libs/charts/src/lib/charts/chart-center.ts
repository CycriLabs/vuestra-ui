import { Directive } from '@angular/core';

/**
 * Marks content projected into the center of a donut chart. It replaces the
 * formatted total and the `centerLabel`, e.g. to show a currency amount:
 *
 * ```html
 * <vc-chart [config]="{ type: 'donut' }" [data]="data">
 *   <div vcChartCenter>{{ total | translocoCurrency }}</div>
 * </vc-chart>
 * ```
 */
@Directive({
  selector: '[vcChartCenter]',
  host: { class: 'vc-chart-center' },
})
export class ChartCenter {}
