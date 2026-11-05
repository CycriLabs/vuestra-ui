import { Component, computed, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import {
  ChartCategory,
  ChartCategoryClick,
  ChartComponent,
  ChartConfig,
  ChartData,
  ChartValueFormatter,
} from '@vuestra/charts';
import { DemoComponents } from '../../../../components/demo-components';

interface BarChartOptions {
  background: boolean;
  backgroundColor: string;
  crosshair: boolean;
  yGrid: boolean;
  unavailable: boolean;
  unavailableLabel: string;
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
/** Months before this one have actual values, the others are forecast. */
const CURRENT_MONTH = 7;

const currency = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'EUR',
});

@Component({
  imports: [FormField, DemoComponents, ChartComponent],
  template: `
    <demo-container>
      <demo-title>Bar Chart</demo-title>
      <demo-description>
        The <code>vc-chart</code> with type <code>bar</code> stacks the data
        sets per category. The <code>x</code> value of a data point is the index
        of its category. Hatched data sets tell e.g. forecast values apart from
        actual ones, <code>null</code> values render no bar and unavailable
        categories are shown muted with a label.
      </demo-description>

      <demo-section
        id="basic-usage"
        title="Basic Usage"
        (widthChanged)="chartWidth.set($event - 42)"
      >
        <vc-chart
          label="Dividends per month"
          [categories]="categories()"
          [config]="chartConfig()"
          [data]="chartData"
          [height]="chartHeight()"
          [tooltipFormatter]="formatter"
          [width]="chartWidth()"
          (categoryClick)="selected.set($event)"
        />
        <p class="mt-2 text-sm">
          Clicked category:
          {{ selected()?.category?.label ?? 'none' }}
        </p>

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
              Enable Y Grid:
              <input type="checkbox" [formField]="optionsForm.yGrid" />
            </label>
            <label>
              Mark March as unavailable:
              <input type="checkbox" [formField]="optionsForm.unavailable" />
            </label>
            <label>
              Unavailable Label:
              <input type="text" [formField]="optionsForm.unavailableLabel" />
            </label>
          </form>
        </ng-template>
      </demo-section>
    </demo-container>
  `,
})
export class BarChartDocs {
  protected readonly optionsModel = signal<BarChartOptions>({
    background: true,
    backgroundColor: '#ffffff',
    crosshair: true,
    yGrid: true,
    unavailable: true,
    unavailableLabel: 'No data',
  });
  protected readonly optionsForm = form(this.optionsModel);

  protected readonly chartWidth = signal<number>(800);
  protected readonly chartHeight = signal<number>(300);
  protected readonly selected = signal<ChartCategoryClick | null>(null);

  protected readonly chartConfig = computed<ChartConfig>(() => ({
    type: 'bar',
    enableBackground: this.optionsModel().background,
    backgroundColor: this.optionsModel().backgroundColor,
    enableCrosshair: this.optionsModel().crosshair,
    enableYGrid: this.optionsModel().yGrid,
    unavailableLabel: this.optionsModel().unavailableLabel,
    tooltipTotalLabel: 'Total',
    padding: { top: 20, right: 20, bottom: 30, left: 50 },
  }));
  protected readonly categories = computed<ChartCategory[]>(() =>
    MONTHS.map((label, index) => ({
      label,
      unavailable: this.optionsModel().unavailable && index === 2,
    }))
  );

  protected readonly formatter: ChartValueFormatter = value =>
    currency.format(value);

  protected readonly chartData: ChartData[] = [
    {
      label: 'Received',
      data: MONTHS.map((_, x) => ({
        x,
        y: x < CURRENT_MONTH ? 40 + ((x * 37) % 60) : null,
      })),
    },
    {
      label: 'Expected',
      fill: 'hatched',
      data: MONTHS.map((_, x) => ({
        x,
        y: x >= CURRENT_MONTH ? 50 + ((x * 23) % 40) : null,
      })),
    },
    {
      label: 'Special dividends',
      data: [
        { x: 4, y: 35 },
        { x: 10, y: 20 },
      ],
    },
  ];
}
