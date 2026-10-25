import { Component, computed, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { ChartComponent, ChartConfig, ChartData } from '@eam-js/charts';
import { DemoComponents } from '../../../../components/demo-components';

interface PieChartOptions {
  background: boolean;
  backgroundColor: string;
}

@Component({
  imports: [FormField, DemoComponents, ChartComponent],
  template: `
    <demo-container>
      <demo-title>Pie Chart</demo-title>
      <demo-description>
        The <code>vc-chart</code> displays a pie chart with
        <code>type: 'pie'</code>. It renders one slice per data point of the
        first data set, like the donut chart, but without the hole and the total
        in the center.
      </demo-description>

      <demo-section
        id="basic-usage"
        title="Basic Usage"
        (widthChanged)="chartWidth.set($event - 42)"
      >
        <vc-chart
          [config]="chartConfig()"
          [data]="chartData"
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
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="custom-colors" title="Custom Colors">
        <p>
          Each data point can have its own <code>color</code>, including CSS
          variables such as <code>var(--vx-muted)</code>. Without values, a
          muted disc is shown.
        </p>
        <div class="flex flex-wrap gap-6">
          <vc-chart
            [config]="smallConfig"
            [data]="colorData"
            [height]="192"
            [width]="192"
          />
          <vc-chart
            [config]="smallConfig"
            [data]="emptyData"
            [height]="192"
            [width]="192"
          />
        </div>
      </demo-section>
    </demo-container>
  `,
})
export class PieChartDocs {
  protected readonly optionsModel = signal<PieChartOptions>({
    background: true,
    backgroundColor: '#ffffff',
  });
  protected readonly optionsForm = form(this.optionsModel);

  protected readonly chartWidth = signal<number>(800);
  protected readonly chartHeight = signal<number>(300);
  protected readonly chartConfig = computed<ChartConfig>(() => ({
    type: 'pie',
    enableBackground: this.optionsModel().background,
    backgroundColor: this.optionsModel().backgroundColor,
  }));
  protected readonly chartData: ChartData[] = [
    {
      data: [
        { x: 1, y: 20 },
        { x: 2, y: 30 },
        { x: 3, y: 50 },
        { x: 4, y: 40 },
        { x: 5, y: 60 },
      ],
    },
  ];

  protected readonly smallConfig: ChartConfig = {
    type: 'pie',
    enableBackground: false,
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
  };
  protected readonly colorData: ChartData[] = [
    {
      data: [
        { x: 1, y: 900, color: '#2196F3' },
        { x: 2, y: 600, color: '#4CAF50' },
        { x: 3, y: 1250, color: 'var(--vx-muted)' },
      ],
    },
  ];
  protected readonly emptyData: ChartData[] = [{ data: [] }];
}
