import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
  imports: [
    DatePipe,
    ChartCrosshairComponent,
    ChartDataPointHighlightComponent,
    ChartGridComponent,
    ChartZoomComponent,
  ],
  selector: 'eamc-chart',
  templateUrl: './chart.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ChartService],
  host: {
    class: 'user-select-none',
  },
})
export class ChartComponent implements OnInit {
  #chartService = inject(ChartService);

  config = input(DEFAULT_CONFIG, { transform: mergeWithDefault });
  data = input<ChartData[]>([]);
  width = input(800);
  height = input(500);

  xAxisTicks = this.#chartService.xAxisTicks;
  yAxisTicks = this.#chartService.yAxisTicks;

  scaledPoints = this.#chartService.scaledPoints;
  pathData = computed(() =>
    this.scaledPoints()
      .map((point, i) => `${i === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' ')
  );

  chartSvgElement = viewChild.required<ElementRef<SVGElement>>('chart');

  ngOnInit() {
    this.#chartService.initialize(
      this.chartSvgElement,
      this.config,
      this.width,
      this.height,
      this.data
    );
  }
}
