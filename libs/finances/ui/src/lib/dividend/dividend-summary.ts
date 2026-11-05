import { Component, computed, input } from '@angular/core';
import { NotificationBox } from '@vuestra/components/notification';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoCurrencyPipe, TranslocoDatePipe } from '@vuestra/core/l10n';
import { DividendAmountMode, DividendReportDto } from '@vuestra/finances/api';

/**
 * Dividends of a year: the total, split into received and forecast, the held
 * securities without dividend data and the last synchronization.
 */
@Component({
  selector: 'dividend-summary',
  imports: [
    NotificationBox,
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    TranslocoDirective,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-dividends.summary'"
      class="flex flex-col gap-4"
    >
      <div class="flex flex-col">
        <span class="text-muted-foreground text-xs">
          {{ t('total', { year: report().year }) }}
        </span>
        <span
          class="text-3xl font-semibold tabular-nums"
          data-test="total"
          [class.text-muted-foreground]="total() === null"
        >
          @if (total() !== null) {
            {{ total() | translocoCurrency: 'symbol' : {} : report().currency }}
          } @else {
            {{ t('no-data') }}
          }
        </span>
      </div>

      <dl class="grid grid-cols-2 gap-3">
        <div class="flex flex-col rounded-lg border px-4 py-3">
          <dt class="text-muted-foreground text-xs">{{ t('received') }}</dt>
          <dd class="text-xl font-semibold tabular-nums" data-test="received">
            @if (received() !== null) {
              {{
                received()
                  | translocoCurrency: 'symbol' : {} : report().currency
              }}
            } @else {
              –
            }
          </dd>
        </div>
        <div class="flex flex-col rounded-lg border px-4 py-3">
          <dt class="text-muted-foreground text-xs">{{ t('forecast') }}</dt>
          <dd class="text-xl font-semibold tabular-nums" data-test="forecast">
            @if (forecast() !== null) {
              {{
                forecast()
                  | translocoCurrency: 'symbol' : {} : report().currency
              }}
            } @else {
              –
            }
          </dd>
        </div>
      </dl>

      @if (report().securitiesWithoutData.length) {
        <vx-notification-box data-test="without-data" type="warning">
          <p>{{ t('without-data') }}</p>
          <p class="text-xs">{{ securitiesWithoutData() }}</p>
        </vx-notification-box>
      }

      <span class="text-muted-foreground text-xs" data-test="last-sync">
        @if (report().lastSyncAt; as lastSyncAt) {
          {{
            t('last-sync', {
              date:
                lastSyncAt
                | translocoDate: { dateStyle: 'medium', timeStyle: 'short' },
            })
          }}
        } @else {
          {{ t('never-synced') }}
        }
      </span>
    </div>
  `,
})
export class DividendSummary {
  readonly report = input.required<DividendReportDto>();
  readonly mode = input<DividendAmountMode>('net');

  protected readonly total = computed(
    () => this.report().total.sum?.[this.mode()] ?? null
  );
  protected readonly received = computed(
    () => this.report().total.received?.[this.mode()] ?? null
  );
  protected readonly forecast = computed(
    () => this.report().total.forecast?.[this.mode()] ?? null
  );
  protected readonly securitiesWithoutData = computed(() =>
    this.report()
      .securitiesWithoutData.map(security =>
        security.name
          ? `${security.name} (${security.ticker})`
          : security.ticker
      )
      .join(', ')
  );
}
