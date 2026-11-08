import { Component, computed, inject, input, signal } from '@angular/core';
import {
  ChartCategory,
  ChartComponent,
  ChartConfig,
  ChartData,
  ChartValueFormatter,
} from '@vuestra/charts';
import { CardImports } from '@vuestra/components/card';
import { ResizeObserverDirective } from '@vuestra/components/resize-observer';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { injectLocale, TranslocoLocaleService } from '@vuestra/core/l10n';
import { DAYS_OF_WEEK, OccupancyDto } from '@vuestra/persons/api';
import {
  floorPlanOccupancy,
  hoursOf,
  occupancySeries,
  totalOccupancy,
  unavailableWeekday,
  weekdaySeries,
} from './desk-analytics-model';

const ROOM_KEYS = new Set([
  'rangeBookedSlots',
  'perDayHint',
  'perWeekdayHint',
  'bookedSlots',
]);

const DAY = 24 * 60 * 60 * 1000;

/**
 * Occupancy of the floor plans over the range: bookings today and this week,
 * the occupancy of the range, a line per floor plan with its occupancy per
 * day and the booked slots per day of the week.
 */
@Component({
  selector: 'desk-occupancy',
  imports: [
    CardImports,
    ChartComponent,
    ResizeObserverDirective,
    TranslocoDirective,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'persons.deskAnalytics.occupancy'"
      class="flex flex-col gap-4"
    >
      <dl class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        @for (kpi of kpis(); track kpi.key) {
          <vx-card class="gap-1 px-4 py-3" [attr.data-test]="'kpi-' + kpi.key">
            <dt class="text-muted-foreground text-xs">{{ t(key(kpi.key)) }}</dt>
            <dd class="text-2xl font-semibold tabular-nums">
              {{ kpi.value }}
            </dd>
          </vx-card>
        }
      </dl>

      <vx-card class="gap-3 py-4">
        <vx-card-header class="px-4">
          <vx-card-title>{{ t('perDay') }}</vx-card-title>
          <vx-card-subtitle>{{ t(key('perDayHint')) }}</vx-card-subtitle>
        </vx-card-header>
        <vx-card-content class="flex flex-col gap-3 px-4">
          @if (plans().length) {
            <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              @for (plan of plans(); track plan.floorPlanId) {
                <li
                  class="flex items-center gap-1.5"
                  data-test="floor-plan-occupancy"
                >
                  <span
                    class="size-2.5 rounded-full"
                    [style.background-color]="plan.color"
                  ></span>
                  {{ plan.name }}
                  <span class="text-muted-foreground tabular-nums">
                    {{ percent(plan.occupancy) }}
                  </span>
                </li>
              }
            </ul>
            <vc-chart
              vxResizeObserver
              [config]="lineConfig"
              [data]="lines()"
              [height]="280"
              [label]="t('perDay')"
              [tooltipFormatter]="percentFormatter"
              [width]="lineWidth()"
              (widthChanged)="lineWidth.set($event)"
            />
          } @else {
            <p class="text-muted-foreground py-6 text-center text-sm">
              {{ t('noData') }}
            </p>
          }
        </vx-card-content>
      </vx-card>

      <vx-card class="gap-3 py-4">
        <vx-card-header class="px-4">
          <vx-card-title>{{ t('perWeekday') }}</vx-card-title>
          <vx-card-subtitle>{{ t(key('perWeekdayHint')) }}</vx-card-subtitle>
        </vx-card-header>
        <vx-card-content class="px-4">
          <vc-chart
            vxResizeObserver
            [categories]="weekdayCategories()"
            [config]="barConfig()"
            [data]="bars()"
            [height]="240"
            [label]="t('perWeekday')"
            [width]="barWidth()"
            (widthChanged)="barWidth.set($event)"
          />
        </vx-card-content>
      </vx-card>
    </div>
  `,
})
export class DeskOccupancy {
  private readonly localeService = inject(TranslocoLocaleService);
  private readonly locale = injectLocale();

  readonly occupancy = input.required<OccupancyDto>();
  /** Meeting rooms are booked in quarter hours, shown as hours. */
  readonly rooms = input(false);

  protected readonly lineWidth = signal(800);
  protected readonly barWidth = signal(800);

  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$);
  /** Series and weekday labels of the bar chart, in the active language. */
  private readonly labels = computed(() => {
    this.lang();
    return [
      `persons.deskAnalytics.occupancy.${this.key('bookedSlots')}`,
      'persons.deskAnalytics.occupancy.noBookableSlots',
      ...DAYS_OF_WEEK.map(
        day => `persons.floorPlanDialog.weekdaysShort.${day}`
      ),
    ].map(key => this.transloco.translate(key));
  });

  protected readonly plans = computed(() =>
    floorPlanOccupancy(this.occupancy().days)
  );
  protected readonly lines = computed<ChartData[]>(() =>
    occupancySeries(this.occupancy().days, this.plans())
  );
  protected readonly bars = computed<ChartData[]>(() =>
    weekdaySeries(this.occupancy().weekdays, this.labels()[0], this.rooms())
  );
  protected readonly weekdayCategories = computed<ChartCategory[]>(() =>
    this.occupancy().weekdays.map(weekday => ({
      label: this.labels()[2 + DAYS_OF_WEEK.indexOf(weekday.weekday)],
      unavailable: unavailableWeekday(weekday),
    }))
  );

  protected readonly kpis = computed(() => {
    const { bookingsToday, bookingsThisWeek, days } = this.occupancy();
    const booked = days.reduce((sum, day) => sum + day.bookedSlots, 0);
    return [
      { key: 'today', value: this.decimal(bookingsToday) },
      { key: 'thisWeek', value: this.decimal(bookingsThisWeek) },
      { key: 'rangeOccupancy', value: this.percent(totalOccupancy(days)) },
      {
        key: 'rangeBookedSlots',
        value: this.decimal(this.rooms() ? hoursOf(booked) : booked),
      },
    ];
  });

  protected readonly lineConfig: ChartConfig = {
    type: 'line',
    enableZoom: false,
    xAxisFormat: { month: 'short', day: 'numeric' },
    xAxisMinTickInterval: DAY,
    tooltipFormat: { dateStyle: 'medium' },
    yAxisFormat: { maximumFractionDigits: 0 },
    padding: { top: 20, right: 20, bottom: 30, left: 50 },
  };
  protected readonly barConfig = computed<ChartConfig>(() => ({
    type: 'bar',
    unavailableLabel: this.labels()[1],
    yAxisFormat: { maximumFractionDigits: 0 },
    padding: { top: 20, right: 20, bottom: 30, left: 50 },
  }));

  protected readonly percentFormatter: ChartValueFormatter = value =>
    this.percent(value);

  /** E.g. "42.5 %"; "–" without bookable slots. */
  protected percent(value: number | null): string {
    return value === null
      ? '–'
      : this.localeService.localizeNumber(
          value / 100,
          'percent',
          this.locale(),
          {
            maximumFractionDigits: 1,
          }
        );
  }

  /** Rooms word slots as hours: `rooms.<key>` for the keys about slots. */
  protected key(key: string): string {
    return this.rooms() && ROOM_KEYS.has(key) ? `rooms.${key}` : key;
  }

  private decimal(value: number): string {
    return this.localeService.localizeNumber(value, 'decimal', this.locale());
  }
}
