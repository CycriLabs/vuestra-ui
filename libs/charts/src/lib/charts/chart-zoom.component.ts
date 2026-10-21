import { Component, computed, inject } from '@angular/core';
import { ChartService } from './chart.service';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[vcChartZoom]',
  template: ` <!-- Selection Rectangle -->
    @if (selectionRect(); as rect) {
      <svg:rect
        fill="rgba(120, 170, 250, 0.2)"
        stroke="rgba(70, 130, 230, 0.8)"
        stroke-dasharray="5,5"
        stroke-width="1"
        [attr.height]="rect.height"
        [attr.width]="rect.width"
        [attr.x]="rect.x"
        [attr.y]="rect.y"
      />
    }`,
})
export class ChartZoomComponent {
  private readonly chartService = inject(ChartService);

  // Handle all drag directions (left-to-right, right-to-left, etc.)
  protected readonly selectionRect = computed(() => {
    const selection = this.chartService.selection();
    if (!selection) {
      return null;
    }
    const { start, end } = selection;
    return {
      x: Math.min(start.x, end.x),
      y: Math.min(start.y, end.y),
      width: Math.abs(end.x - start.x),
      height: Math.abs(end.y - start.y),
    };
  });
}
