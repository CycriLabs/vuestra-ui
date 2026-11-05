import { Component, computed, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import {
  ChartCenter,
  ChartComponent,
  ChartConfig,
  ChartData,
} from '@vuestra/charts';
import { DemoComponents } from '../../../../components/demo-components';

interface DonutChartOptions {
  background: boolean;
  backgroundColor: string;
  randomData: boolean;
}

@Component({
  imports: [FormField, DemoComponents, ChartCenter, ChartComponent],
  template: `
    <demo-container>
      <demo-title>Donut Chart</demo-title>
      <demo-description>
        The <code>vc-chart</code> displays a donut chart.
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
              Use Random Data:
              <input type="checkbox" [formField]="optionsForm.randomData" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="custom-center" title="Custom Center">
        <p>
          Content marked with <code>vcChartCenter</code> replaces the total and
          the <code>centerLabel</code> in the center of the donut, e.g. to show
          a currency amount or a status. Segment colors can be CSS variables,
          e.g. <code>var(--muted)</code> for a remainder. Donuts without values
          show a muted ring.
        </p>
        <vc-chart
          [config]="centerConfig"
          [data]="centerData"
          [height]="192"
          [width]="192"
        >
          <div vcChartCenter>
            <div class="text-muted-foreground text-xs">Left to spend</div>
            <div class="text-xl font-semibold tabular-nums">$ 1,250.00</div>
          </div>
        </vc-chart>
      </demo-section>
    </demo-container>
  `,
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
    centerLabel: 'Total',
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
  protected readonly centerConfig: ChartConfig = {
    type: 'donut',
    enableBackground: false,
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
  };
  protected readonly centerData: ChartData[] = [
    {
      data: [
        { x: 1, y: 900, color: '#2196F3' },
        { x: 2, y: 600, color: '#4CAF50' },
        { x: 3, y: 1250, color: 'var(--muted)' },
      ],
    },
  ];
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
