import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  OnInit,
  viewChild,
} from '@angular/core';
import { DEFAULT_CONFIG, mergeWithDefault } from './chart-config';
import { ChartCrosshairComponent } from './chart-crosshair.component';
import { ChartData } from './chart-data';
import { ChartDataPointHighlightComponent } from './chart-data-point-highlight.component';
import { ChartGridComponent } from './chart-grid.component';
import { ChartZoomComponent } from './chart-zoom.component';
import { ChartService } from './chart.service';

@Component({
  selector: 'eamc-chart',
  imports: [
    DatePipe,
    ChartCrosshairComponent,
    ChartDataPointHighlightComponent,
    ChartGridComponent,
    ChartZoomComponent,
  ],
  templateUrl: './chart.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ChartService],
  host: {
    class: 'user-select-none',
  },
})
export class ChartComponent implements OnInit {
  readonly config = input(DEFAULT_CONFIG, { transform: mergeWithDefault });
  readonly data = input<ChartData[]>([]);
  readonly width = input(800);
  readonly height = input(500);

  private readonly chartService = inject(ChartService);
  private readonly chartSvgElement =
    viewChild.required<ElementRef<SVGElement>>('chart');

  protected readonly xAxisTicks = this.chartService.xAxisTicks;
  protected readonly yAxisTicks = this.chartService.yAxisTicks;

  protected readonly scaledPoints = this.chartService.scaledPoints;
  protected readonly pathData = this.chartService.pathData;
  protected readonly donutData = this.chartService.donutData;

  ngOnInit() {
    this.chartService.initialize(
      this.chartSvgElement,
      this.config,
      this.width,
      this.height,
      this.data
    );
  }
}
