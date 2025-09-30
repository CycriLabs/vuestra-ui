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
            stroke="#e0e0e0"
            stroke-dasharray="3,3"
            stroke-width="1"
            [attr.x1]="tick.x"
            [attr.x2]="tick.x"
            [attr.y1]="config().padding.top"
            [attr.y2]="height() - config().padding.bottom"
          />
        }
      }

      <!-- Horizontal grid lines -->
      @if (config().enableYGrid) {
        @for (tick of yAxisTicks(); track tick.id) {
          <svg:line
            stroke="#e0e0e0"
            stroke-dasharray="3,3"
            stroke-width="1"
            [attr.x1]="config().padding.left"
            [attr.x2]="width() - config().padding.right"
            [attr.y1]="tick.y"
            [attr.y2]="tick.y"
          />
        }
      }
    </svg:g>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartGridComponent {
  private readonly chartService = inject(ChartService);

  protected readonly config = this.chartService.config;
  protected readonly width = this.chartService.width;
  protected readonly height = this.chartService.height;
  protected readonly xAxisTicks = this.chartService.xAxisTicks;
  protected readonly yAxisTicks = this.chartService.yAxisTicks;
}
