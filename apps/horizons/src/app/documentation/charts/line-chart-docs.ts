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
import { DemoComponents } from '../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents, ChartComponent],
  template: `
    <demo-container>
      <demo-title>Line Chart</demo-title>
      <demo-description>
        The <code>eamx-chart</code> allows to display a line chart.
      </demo-description>

      <demo-section
        title="Basic Usage"
        id="basic-usage"
        (widthChanged)="chartWidth.set($event - 42)"
      >
        <eamc-chart
          [width]="chartWidth()"
          [height]="chartHeight()"
          [config]="chartConfig()"
          [data]="chartData()"
        />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Enable Background:
              <input type="checkbox" formControlName="background" />
            </label>
            <label>
              Background Color:
              <input type="color" formControlName="backgroundColor" />
            </label>
            <label>
              Enable Crosshair:
              <input type="checkbox" formControlName="crosshair" />
            </label>
            <label>
              Enable Zoom:
              <input type="checkbox" formControlName="zoom" />
            </label>
            <label>
              Enable X Grid:
              <input type="checkbox" formControlName="xGrid" />
            </label>
            <label>
              Enable Y Grid:
              <input type="checkbox" formControlName="yGrid" />
            </label>
            <label>
              Enable X Axis:
              <input type="checkbox" formControlName="xAxis" />
            </label>
            <label>
              Enable Y Axis:
              <input type="checkbox" formControlName="yAxis" />
            </label>
            <label>
              Enable X Axis Ticks:
              <input type="checkbox" formControlName="xAxisTicks" />
            </label>
            <label>
              Enable Y Axis Ticks:
              <input type="checkbox" formControlName="yAxisTicks" />
            </label>
          </form>
        </ng-template>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LineChartDocs {
  private readonly formBuilder = inject(FormBuilder);

  protected readonly options = this.formBuilder.nonNullable.group({
    background: [true],
    backgroundColor: ['#ffffff'],
    crosshair: [false],
    zoom: [false],
    xGrid: [false],
    yGrid: [false],
    xAxis: [true],
    yAxis: [true],
    xAxisTicks: [true],
    yAxisTicks: [true],
  });

  private readonly enableBackground = toSignal(
    this.options.controls.background.valueChanges,
    { initialValue: true }
  );
  readonly backgroundColor = toSignal(
    this.options.controls.backgroundColor.valueChanges,
    { initialValue: '#ffffff' }
  );
  private readonly enableCrosshair = toSignal(
    this.options.controls.crosshair.valueChanges,
    { initialValue: false }
  );
  private readonly enableZoom = toSignal(
    this.options.controls.zoom.valueChanges,
    { initialValue: false }
  );
  private readonly enableXGrid = toSignal(
    this.options.controls.xGrid.valueChanges,
    { initialValue: false }
  );
  private readonly enableYGrid = toSignal(
    this.options.controls.yGrid.valueChanges,
    { initialValue: false }
  );
  private readonly enableXAxis = toSignal(
    this.options.controls.xAxis.valueChanges,
    { initialValue: true }
  );
  private readonly enableYAxis = toSignal(
    this.options.controls.yAxis.valueChanges,
    { initialValue: true }
  );
  private readonly enableXAxisTicks = toSignal(
    this.options.controls.xAxisTicks.valueChanges,
    { initialValue: true }
  );
  private readonly enableYAxisTicks = toSignal(
    this.options.controls.yAxisTicks.valueChanges,
    { initialValue: true }
  );

  protected readonly chartWidth = signal<number>(800);
  protected readonly chartHeight = signal<number>(300);
  protected readonly chartConfig = computed<ChartConfig>(() => ({
    type: 'line',
    enableBackground: this.enableBackground(),
    backgroundColor: this.backgroundColor(),
    enableCrosshair: this.enableCrosshair(),
    enableZoom: this.enableZoom(),
    enableXGrid: this.enableXGrid(),
    enableYGrid: this.enableYGrid(),
    enableXAxis: this.enableXAxis(),
    enableYAxis: this.enableYAxis(),
    enableXAxisTicks: this.enableXAxisTicks(),
    enableYAxisTicks: this.enableYAxisTicks(),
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
