import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ChartComponent, ChartConfig, ChartData } from '@eam-js/charts';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents, ChartComponent],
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
          <form [formGroup]="options">
            <label>
              Enable Background:
              <input formControlName="background" type="checkbox" />
            </label>
            <label>
              Background Color:
              <input formControlName="backgroundColor" type="color" />
            </label>
            <label>
              Use Random Data:
              <input formControlName="randomData" type="checkbox" />
            </label>
          </form>
        </ng-template>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DonutChartDocs {
  private readonly formBuilder = inject(FormBuilder);

  protected readonly options = this.formBuilder.nonNullable.group({
    background: [true],
    backgroundColor: ['#ffffff'],
    randomData: [true],
  });

  private readonly enableBackground = toSignal(
    this.options.controls.background.valueChanges,
    { initialValue: true }
  );
  readonly backgroundColor = toSignal(
    this.options.controls.backgroundColor.valueChanges,
    { initialValue: '#ffffff' }
  );
  private readonly randomData = toSignal(
    this.options.controls.randomData.valueChanges,
    { initialValue: false }
  );

  protected readonly chartWidth = signal<number>(800);
  protected readonly chartHeight = signal<number>(300);
  protected readonly chartConfig = computed<ChartConfig>(() => ({
    type: 'donut',
    enableBackground: this.enableBackground(),
    backgroundColor: this.backgroundColor(),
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
    this.randomData()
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
