import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ChartCategory,
  ChartCategoryClick,
  ChartComponent,
  ChartConfig,
  ChartData,
  ChartValueFormatter,
} from '@eam-js/charts';
import { ResizeObserverDirective } from '@eam-js/components/resize-observer';
import { translateObjectSignal, TranslocoDirective } from '@eam-js/core/i18n';
import { TranslocoLocaleService } from '@eam-js/core/l10n';
import {
  DividendAmountDto,
  DividendAmountMode,
  DividendMonthDto,
} from '@eam-js/finances/api';

const COLOR = '#4CAF50';

/** First day of a month like `2026-09` at midnight UTC. */
function monthStart(month: string): Date {
  const [year, monthOfYear] = month.split('-').map(Number);
  return new Date(Date.UTC(year, monthOfYear - 1, 1));
}

/**
 * Dividends of the months of a year: received amounts solid, forecast amounts
 * hatched on top; months without data are muted and never shown as zero.
 */
@Component({
  selector: 'dividend-chart',
  imports: [ChartComponent, ResizeObserverDirective, TranslocoDirective],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-dividends.chart'"
      class="flex flex-col gap-3"
    >
      <ul
        class="vx-text-xs flex flex-wrap justify-end gap-4"
        data-test="legend"
      >
        <li class="flex items-center gap-1.5">
          <span class="swatch" [style.--swatch]="color"></span>
          {{ t('received') }}
        </li>
        <li class="flex items-center gap-1.5">
          <span class="swatch hatched" [style.--swatch]="color"></span>
          {{ t('forecast') }}
        </li>
        @if (hasUnavailableMonths()) {
          <li class="flex items-center gap-1.5">
            <span class="swatch unavailable"></span>
            {{ t('no-data') }}
          </li>
        }
      </ul>
      <vc-chart
        vxResizeObserver
        [categories]="categories()"
        [config]="config()"
        [data]="chartData()"
        [height]="height()"
        [label]="t('label')"
        [tooltipFormatter]="formatter()"
        [width]="width()"
        (categoryClick)="selectMonth($event)"
        (widthChanged)="width.set($event)"
      />
    </div>
  `,
  styles: `
    .swatch {
      width: 0.625rem;
      height: 0.625rem;
      border-radius: 9999px;
      background: var(--swatch);
    }
    .swatch.hatched {
      background: repeating-linear-gradient(
        45deg,
        var(--swatch) 0 2px,
        transparent 2px 4px
      );
      box-shadow: inset 0 0 0 1px var(--swatch);
    }
    .swatch.unavailable {
      background: var(--vx-muted, #f4f4f5);
      box-shadow: inset 0 0 0 1px var(--vx-border, #e0e0e0);
    }
  `,
})
export class DividendChart {
  private readonly localeService = inject(TranslocoLocaleService);

  /** The twelve months of the dividend report. */
  readonly months = input.required<DividendMonthDto[]>();
  readonly mode = input<DividendAmountMode>('net');
  /** Currency of the amounts. */
  readonly currency = input.required<string>();
  readonly height = input(280);

  /** The clicked month, e.g. `2026-09`. */
  readonly monthClick = output<string>();

  protected readonly color = COLOR;
  protected readonly width = signal(800);

  private readonly locale = toSignal(this.localeService.localeChanges$, {
    initialValue: this.localeService.getLocale(),
  });
  private readonly labels = translateObjectSignal('sec-dividends.chart');

  protected readonly hasUnavailableMonths = computed(() =>
    this.months().some(month => month.status === 'UNAVAILABLE')
  );

  protected readonly config = computed<ChartConfig>(() => ({
    type: 'bar',
    unavailableLabel: this.labels()['no-data'],
    tooltipTotalLabel: this.labels()['total'],
    padding: { top: 20, right: 20, bottom: 30, left: 60 },
  }));

  protected readonly categories = computed<ChartCategory[]>(() =>
    this.months().map(month => ({
      label: this.localeService.localizeDate(
        monthStart(month.month),
        this.locale(),
        { month: 'short', timeZone: 'UTC' }
      ),
      unavailable: month.status === 'UNAVAILABLE',
    }))
  );

  protected readonly chartData = computed<ChartData[]>(() => {
    const mode = this.mode();
    const value = (month: DividendMonthDto, amount?: DividendAmountDto) =>
      month.status === 'UNAVAILABLE' || !amount ? null : amount[mode];
    return [
      {
        color: COLOR,
        label: this.labels()['received'],
        data: this.months().map((month, x) => ({
          x,
          y: value(month, month.received),
        })),
      },
      {
        color: COLOR,
        fill: 'hatched',
        label: this.labels()['forecast'],
        data: this.months().map((month, x) => ({
          x,
          y: value(month, month.forecast),
        })),
      },
    ];
  });

  protected readonly formatter = computed<ChartValueFormatter>(() => {
    const locale = this.locale();
    const currency = this.currency();
    return value =>
      this.localeService.localizeNumber(value, 'currency', locale, {
        currency,
      });
  });

  protected selectMonth(click: ChartCategoryClick) {
    this.monthClick.emit(this.months()[click.index].month);
  }
}
