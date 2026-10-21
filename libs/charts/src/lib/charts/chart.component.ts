import { Component, inject, input } from '@angular/core';
import { TranslocoDatePipe, TranslocoDecimalPipe } from '@eam-js/core/l10n';
import { DEFAULT_CONFIG, mergeWithDefault } from './chart-config';
import { ChartCrosshairComponent } from './chart-crosshair.component';
import { ChartData } from './chart-data';
import { ChartDataPointHighlightComponent } from './chart-data-point-highlight.component';
import { ChartGridComponent } from './chart-grid.component';
import { ChartHost } from './chart-host';
import { ChartTooltipComponent } from './chart-tooltip.component';
import { ChartZoomComponent } from './chart-zoom.component';
import { ChartService, Point } from './chart.service';

@Component({
  selector: 'eamc-chart',
  imports: [
    TranslocoDatePipe,
    TranslocoDecimalPipe,
    ChartCrosshairComponent,
    ChartDataPointHighlightComponent,
    ChartGridComponent,
    ChartTooltipComponent,
    ChartZoomComponent,
  ],
  templateUrl: './chart.component.html',
  styles: `
    :host {
      display: block;
      position: relative;
      user-select: none;
    }
    svg {
      display: block;
    }
    .donut-segment {
      stroke: var(--vx-card, white);
    }
  `,
  providers: [
    {
      provide: ChartService,
      useFactory: () => inject(ChartComponent).chartService,
    },
  ],
})
export class ChartComponent implements ChartHost {
  readonly config = input(DEFAULT_CONFIG, { transform: mergeWithDefault });
  readonly data = input<ChartData[]>([]);
  readonly width = input(800);
  readonly height = input(500);
  /** Accessible name of the chart, e.g. its title. */
  readonly label = input<string>();

  /** Shared with the chart parts, see `providers`. */
  readonly chartService = new ChartService(this);

  protected readonly clipPathId = this.chartService.clipPathId;
  protected readonly plot = this.chartService.plot;
  protected readonly xAxisTicks = this.chartService.xAxisTicks;
  protected readonly yAxisTicks = this.chartService.yAxisTicks;
  protected readonly series = this.chartService.series;
  protected readonly donutSegments = this.chartService.donutSegments;
  protected readonly donutTotal = this.chartService.donutTotal;

  protected onMouseMove(event: MouseEvent) {
    this.chartService.pointerMove(this.toSvgPoint(event));
  }

  protected onMouseDown(event: MouseEvent) {
    this.chartService.pointerDown(this.toSvgPoint(event));
  }

  protected onMouseUp(event: MouseEvent) {
    this.chartService.pointerUp(this.toSvgPoint(event));
  }

  protected onMouseLeave() {
    this.chartService.pointerLeave();
  }

  /** Mouse position relative to the SVG element. */
  private toSvgPoint(event: MouseEvent): Point {
    const rect = (event.currentTarget as Element).getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
}
