import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ChartService } from './chart.service';

@Component({
  selector: 'g[eamcChartGrid]',
  template: `
    <svg:g>
      <!-- Vertical grid lines -->
      @if (config().enableXGrid) {
        @for (tick of xAxisTicks(); track tick.id) {
          <svg:line
            [attr.x1]="tick.x"
            [attr.y1]="config().padding.top"
            [attr.x2]="tick.x"
            [attr.y2]="height() - config().padding.bottom"
            stroke="#e0e0e0"
            stroke-width="1"
            stroke-dasharray="3,3"
          ></svg:line>
        }
      }

      <!-- Horizontal grid lines -->
      @if (config().enableYGrid) {
        @for (tick of yAxisTicks(); track tick.id) {
          <svg:line
            [attr.x1]="config().padding.left"
            [attr.y1]="tick.y"
            [attr.x2]="width() - config().padding.right"
            [attr.y2]="tick.y"
            stroke="#e0e0e0"
            stroke-width="1"
            stroke-dasharray="3,3"
          ></svg:line>
        }
      }
    </svg:g>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartGridComponent {
  #chartService = inject(ChartService);

  config = this.#chartService.config;
  width = this.#chartService.width;
  height = this.#chartService.height;
  xAxisTicks = this.#chartService.xAxisTicks;
  yAxisTicks = this.#chartService.yAxisTicks;
}
