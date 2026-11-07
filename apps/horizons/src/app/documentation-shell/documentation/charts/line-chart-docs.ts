import { Component, computed, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { ChartComponent, ChartConfig, ChartData } from '@vuestra/charts';
import { DemoComponents } from '../../../../components/demo-components';

const AREA_EXAMPLE = `readonly data = computed<ChartData[]>(() => [
  {
    label: 'Balance',
    color: 'var(--primary-text)',
    // opacity of the area below the line, in the color of the series
    area: 0.08,
    data: this.balances().map(({ date, value }) => ({ x: date, y: value })),
  },
]);`;

interface LineChartOptions {
  background: boolean;
  backgroundColor: string;
  crosshair: boolean;
  zoom: boolean;
  xGrid: boolean;
  yGrid: boolean;
  xAxis: boolean;
  yAxis: boolean;
  xAxisTicks: boolean;
  yAxisTicks: boolean;
}

@Component({
  imports: [FormField, DemoComponents, ChartComponent],
  template: `
    <demo-container>
      <demo-title>Line Chart</demo-title>
      <demo-description>
        The <code>vc-chart</code> displays one line per data set.
      </demo-description>

      <demo-section
        id="basic-usage"
        title="Basic Usage"
        (widthChanged)="chartWidth.set($event - 42)"
      >
        <vc-chart
          [config]="chartConfig()"
          [data]="chartData()"
          [height]="chartHeight()"
          [width]="chartWidth()"
        />

        <ng-template demo-controls>
          <form>
            <label>
              Enable Background:
              <input type="checkbox" [formField]="optionsForm.background" />
            </label>
            <label>
              Background Color:
              <input type="color" [formField]="optionsForm.backgroundColor" />
            </label>
            <label>
              Enable Crosshair:
              <input type="checkbox" [formField]="optionsForm.crosshair" />
            </label>
            <label>
              Enable Zoom:
              <input type="checkbox" [formField]="optionsForm.zoom" />
            </label>
            <label>
              Enable X Grid:
              <input type="checkbox" [formField]="optionsForm.xGrid" />
            </label>
            <label>
              Enable Y Grid:
              <input type="checkbox" [formField]="optionsForm.yGrid" />
            </label>
            <label>
              Enable X Axis:
              <input type="checkbox" [formField]="optionsForm.xAxis" />
            </label>
            <label>
              Enable Y Axis:
              <input type="checkbox" [formField]="optionsForm.yAxis" />
            </label>
            <label>
              Enable X Axis Ticks:
              <input type="checkbox" [formField]="optionsForm.xAxisTicks" />
            </label>
            <label>
              Enable Y Axis Ticks:
              <input type="checkbox" [formField]="optionsForm.yAxisTicks" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section
        id="area"
        title="Area"
        (widthChanged)="areaWidth.set($event - 42)"
      >
        <p class="mb-3 text-sm">
          Set <code>area</code> on a data set to fill the space below its line
          down to the bottom of the plot, in the color of the series. The value
          is the opacity of the area; a low value such as
          <code>0.08</code> keeps the line in front. Points with a
          <code>null</code> value split the line and its area into segments.
          Only line charts use it.
        </p>
        <vc-chart
          class="mb-3"
          [config]="areaConfig"
          [data]="areaData"
          [height]="chartHeight()"
          [width]="areaWidth()"
        />
        <docs-code-block language="ts" [code]="areaExample" />
      </demo-section>
    </demo-container>
  `,
})
export class LineChartDocs {
  protected readonly optionsModel = signal<LineChartOptions>({
    background: true,
    backgroundColor: '#ffffff',
    crosshair: false,
    zoom: false,
    xGrid: false,
    yGrid: false,
    xAxis: true,
    yAxis: true,
    xAxisTicks: true,
    yAxisTicks: true,
  });
  protected readonly optionsForm = form(this.optionsModel);

  protected readonly chartWidth = signal<number>(800);
  protected readonly chartHeight = signal<number>(300);
  protected readonly chartConfig = computed<ChartConfig>(() => ({
    type: 'line',
    enableBackground: this.optionsModel().background,
    backgroundColor: this.optionsModel().backgroundColor,
    enableCrosshair: this.optionsModel().crosshair,
    enableZoom: this.optionsModel().zoom,
    enableXGrid: this.optionsModel().xGrid,
    enableYGrid: this.optionsModel().yGrid,
    enableXAxis: this.optionsModel().xAxis,
    enableYAxis: this.optionsModel().yAxis,
    enableXAxisTicks: this.optionsModel().xAxisTicks,
    enableYAxisTicks: this.optionsModel().yAxisTicks,
  }));
  protected readonly areaWidth = signal<number>(800);
  protected readonly areaExample = AREA_EXAMPLE;
  protected readonly areaConfig: ChartConfig = {
    type: 'line',
    xAxisFormat: { month: 'short', day: 'numeric' },
    tooltipFormat: { dateStyle: 'medium' },
    padding: { top: 20, right: 20, bottom: 20, left: 60 },
  };
  protected readonly areaData: ChartData[] = [
    {
      label: 'Balance',
      color: 'var(--primary-text)',
      area: 0.08,
      data: Array.from({ length: 60 }, (_, i) => ({
        x: new Date(2026, 0, 1).getTime() + i * 86_400_000,
        // a gap of a few days without values splits the area
        y: i >= 38 && i < 42 ? null : 2_000 + i * 25 + Math.sin(i / 4) * 300,
      })),
    },
  ];
  protected readonly chartData = computed<ChartData[]>(() => [
    {
      label: 'Measured',
      data: Array.from({ length: 100 }, (_, i) => ({
        y: Math.random() + (Math.sin(i / 100) * (100 - i)) / 1.5 + 20,
        x: new Date(2006, 0, 2, 15, 4, 3).getTime() + i * 60_000,
      })),
    },
    {
      label: 'Expected',
      data: Array.from({ length: 100 }, (_, i) => ({
        y: (Math.sin(i / 100) * (100 - i)) / 1.5 + 10,
        x: new Date(2006, 0, 2, 15, 4, 3).getTime() + i * 60_000,
      })),
    },
  ]);
}
