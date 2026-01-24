import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { ChartComponent, ChartConfig, ChartData } from '@eam-js/charts';
import { DemoComponents } from '../../../../components/demo-components';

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
        The <code>eamx-chart</code> allows to display a line chart.
      </demo-description>

      <demo-section
        id="basic-usage"
        title="Basic Usage"
        (widthChanged)="chartWidth.set($event - 42)"
      >
        <eamc-chart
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
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  protected readonly chartData = computed<ChartData[]>(() => [
    {
      data: Array.from({ length: 100 }, (_, i) => ({
        y: Math.random() + (Math.sin(i / 100) * (100 - i)) / 1.5 + 20,
        x: new Date(2006, 0, 2, 15, 4, 3).getTime() + i * 60_000,
      })),
    },
  ]);
}
