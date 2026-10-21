import { Component, computed, inject } from '@angular/core';
import { ChartService } from './chart.service';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[vcChartCrosshair]',
  template: `
    @if (pointer(); as pointer) {
      <!-- Horizontal line -->
      <svg:line
        class="crosshair"
        stroke-dasharray="5,5"
        stroke-width="1"
        [attr.x1]="plot().left"
        [attr.x2]="plot().right"
        [attr.y1]="pointer.y"
        [attr.y2]="pointer.y"
      />
      <!-- Vertical line -->
      <svg:line
        class="crosshair"
        stroke-dasharray="5,5"
        stroke-width="1"
        [attr.x1]="pointer.x"
        [attr.x2]="pointer.x"
        [attr.y1]="plot().top"
        [attr.y2]="plot().bottom"
      />
    }
  `,
  styles: `
    .crosshair {
      stroke: var(--vx-on-muted, rgba(80, 80, 80, 0.6));
    }
  `,
})
export class ChartCrosshairComponent {
  private readonly chartService = inject(ChartService);

  protected readonly plot = this.chartService.plot;
  protected readonly pointer = computed(() =>
    this.chartService.isPointerOverPlot() ? this.chartService.pointer() : null
  );
}
