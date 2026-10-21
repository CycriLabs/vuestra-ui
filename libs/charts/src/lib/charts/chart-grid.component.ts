import { Component, inject } from '@angular/core';
import { ChartService } from './chart.service';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[vcChartGrid]',
  template: `
    <svg:g class="grid" stroke-dasharray="3,3" stroke-width="1">
      <!-- Vertical grid lines -->
      @if (config().enableXGrid) {
        @for (tick of xAxisTicks(); track tick.value) {
          <svg:line
            [attr.x1]="tick.x"
            [attr.x2]="tick.x"
            [attr.y1]="plot().top"
            [attr.y2]="plot().bottom"
          />
        }
      }

      <!-- Horizontal grid lines -->
      @if (config().enableYGrid) {
        @for (tick of yAxisTicks(); track tick.value) {
          <svg:line
            [attr.x1]="plot().left"
            [attr.x2]="plot().right"
            [attr.y1]="tick.y"
            [attr.y2]="tick.y"
          />
        }
      }
    </svg:g>
  `,
  styles: `
    .grid {
      stroke: var(--vx-border, #e0e0e0);
    }
  `,
})
export class ChartGridComponent {
  private readonly chartService = inject(ChartService);

  protected readonly config = this.chartService.config;
  protected readonly plot = this.chartService.plot;
  protected readonly xAxisTicks = this.chartService.xAxisTicks;
  protected readonly yAxisTicks = this.chartService.yAxisTicks;
}
