import { Component, inject } from '@angular/core';
import { ChartService } from './chart.service';

/** Marks the data points the tooltip is shown for. */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[vcChartDataPointHighlight]',
  template: `
    @if (hovered(); as hovered) {
      @for (point of hovered.points; track $index) {
        <svg:circle
          class="highlight"
          r="5"
          stroke-width="2"
          [attr.cx]="point.x"
          [attr.cy]="point.y"
          [attr.fill]="point.color"
        />
      }
    }
  `,
  styles: `
    .highlight {
      stroke: var(--vx-card, white);
    }
  `,
})
export class ChartDataPointHighlightComponent {
  protected readonly hovered = inject(ChartService).hovered;
}
