import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { ChartComponent, ChartConfig, ChartData } from '@eam-js/charts';
import { DemoComponents } from '../../../../components/demo-components';

interface DonutChartOptions {
  background: boolean;
  backgroundColor: string;
  randomData: boolean;
}

@Component({
  imports: [FormField, DemoComponents, ChartComponent],
  template: `
    <demo-container>
      <demo-title>Donut Chart</demo-title>
      <demo-description>
        The <code>eamx-chart</code> allows to display a donut chart.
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
              Use Random Data:
              <input type="checkbox" [formField]="optionsForm.randomData" />
            </label>
          </form>
        </ng-template>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DonutChartDocs {
  protected readonly optionsModel = signal<DonutChartOptions>({
    background: true,
    backgroundColor: '#ffffff',
    randomData: false,
  });
  protected readonly optionsForm = form(this.optionsModel);

  protected readonly chartWidth = signal<number>(800);
  protected readonly chartHeight = signal<number>(300);
  protected readonly chartConfig = computed<ChartConfig>(() => ({
    type: 'donut',
    enableBackground: this.optionsModel().background,
    backgroundColor: this.optionsModel().backgroundColor,
    enableCrosshair: false,
    enableZoom: false,
    enableXGrid: false,
    enableYGrid: false,
    enableXAxis: false,
    enableYAxis: false,
    enableXAxisTicks: false,
    enableYAxisTicks: false,
  }));
  protected readonly chartData = computed<ChartData[]>(() =>
    this.optionsModel().randomData
      ? [
          {
            data: Array.from({ length: 5 }, (_, i) => ({
              y: Math.random() + (Math.sin(i / 100) * (100 - i)) / 1.5 + 20,
              x: new Date(2006, 0, 2, 15, 4, 3).getTime() + i * 60_000,
            })),
          },
        ]
      : [
          {
            data: [
              {
                x: 1,
                y: 20,
              },
              {
                x: 2,
                y: 30,
              },
              {
                x: 3,
                y: 50,
              },
              {
                x: 4,
                y: 40,
              },
              {
                x: 5,
                y: 60,
              },
            ],
          },
        ]
  );
}
