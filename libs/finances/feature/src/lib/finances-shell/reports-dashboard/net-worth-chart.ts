import { Component, computed, input, signal } from '@angular/core';
import { ChartComponent, ChartConfig, ChartData } from '@eam-js/charts';
import { ResizeObserverDirective } from '@eam-js/components/resize-observer';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NetWorthDto } from '@eam-js/finances/api';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';

const SERIES = [
  { key: 'netWorth', color: '#2196F3' },
  { key: 'assets', color: '#4CAF50' },
  { key: 'liabilities', color: '#F44336' },
] as const;

/** Net worth, assets and liabilities over the period. */
@Component({
  selector: 'net-worth-chart',
  imports: [
    TranslocoCurrencyPipe,
    ChartComponent,
    ResizeObserverDirective,
    TranslocoDirective,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-reports'"
      class="flex flex-col gap-3"
    >
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col">
          <span class="eamx-text-muted-xs">{{ t('net-worth') }}</span>
          <span class="text-2xl font-semibold tabular-nums">
            {{
              latest()?.netWorth ?? 0
                | translocoCurrency: 'symbol' : {} : netWorth().currency
            }}
          </span>
          @if (change(); as change) {
            <span
              class="text-xs tabular-nums"
              [class.text-error]="change < 0"
              [class.text-success]="change > 0"
            >
              {{ change > 0 ? '+' : ''
              }}{{
                change | translocoCurrency: 'symbol' : {} : netWorth().currency
              }}
              {{ t('in-period') }}
            </span>
          }
        </div>
        <ul class="eamx-text-xs flex gap-4">
          @for (series of series; track series.key) {
            <li class="flex items-center gap-1.5">
              <span
                class="size-2.5 rounded-full"
                [style.background-color]="series.color"
              ></span>
              {{ t(series.key) }}
            </li>
          }
        </ul>
      </div>
      @if (chartData()[0].data.length > 1) {
        <eamc-chart
          eamxResizeObserver
          [config]="config"
          [data]="chartData()"
          [height]="260"
          [width]="width()"
          (widthChanged)="width.set($event)"
        />
      } @else {
        <span class="eamx-text-muted-xs py-6 text-center">
          {{ t('no-data') }}
        </span>
      }
    </div>
  `,
})
export class NetWorthChart {
  readonly netWorth = input.required<NetWorthDto>();

  protected readonly series = SERIES;
  protected readonly config: ChartConfig = {
    type: 'line',
    xAxisFormat: { month: 'short', day: 'numeric' },
    padding: { top: 20, right: 20, bottom: 20, left: 80 },
  };
  protected readonly width = signal(800);

  protected readonly latest = computed(() => this.netWorth().points.at(-1));
  protected readonly change = computed(() => {
    const points = this.netWorth().points;
    return points.length > 1
      ? (points.at(-1)?.netWorth ?? 0) - points[0].netWorth
      : 0;
  });

  protected readonly chartData = computed<ChartData[]>(() =>
    SERIES.map(({ key, color }) => ({
      color,
      data: this.netWorth().points.map(point => ({
        x: new Date(point.date).getTime(),
        // liabilities are positive when money is owed
        y: point[key],
      })),
    }))
  );
}
