import { Component, input } from '@angular/core';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import {
  EarningsAnnouncementTiming,
  EarningsEventStatus,
} from '@vuestra/finances/api';
import { SecurityAvatar } from '../security-avatar';
import { EarningsEventView } from './earnings-event-view';

const TIMING_ICONS: Record<EarningsAnnouncementTiming, string> = {
  BEFORE_MARKET_OPEN: 'wb_twilight',
  DURING_MARKET_HOURS: 'light_mode',
  AFTER_MARKET_CLOSE: 'dark_mode',
  UNKNOWN: 'schedule',
};

const STATUS_VARIANTS: Record<EarningsEventStatus, TagVariant> = {
  UPCOMING: 'info',
  REPORTED: 'success',
};

/**
 * An earnings event: the security, the fiscal period, the status, timing and
 * whether the security is watched or owned, and the EPS and revenue figures.
 */
@Component({
  selector: 'li[earnings-event-item]',
  imports: [SecurityAvatar, Tag, TranslocoDatePipe, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-earnings.list'">
      @let event = view().event;
      <security-avatar
        [name]="event.name"
        [securityId]="event.securityId"
        [ticker]="event.ticker"
      />

      <div class="flex min-w-0 grow basis-60 flex-col gap-1">
        <span class="flex flex-wrap items-center gap-x-2 text-sm">
          <span class="font-medium" data-test="ticker">
            {{ event.ticker }}
          </span>
          <span class="text-muted-foreground truncate text-xs">
            {{ event.name }}
          </span>
        </span>
        <span class="text-muted-foreground flex flex-wrap gap-x-2 text-xs">
          @if (event.isin) {
            <span data-test="isin">{{ event.isin }}</span>
          }
          <span data-test="fiscal-period">
            @if (event.fiscalPeriod) {
              {{ event.fiscalPeriod }}
            } @else if (view().fiscalPeriodEnd; as periodEnd) {
              {{
                t('quarter-ending', {
                  date: periodEnd | translocoDate: { dateStyle: 'medium' },
                })
              }}
            } @else {
              {{ t('fiscal-period-unknown') }}
            }
          </span>
        </span>
        <span class="flex flex-wrap gap-1">
          <vx-tag data-test="status" [variant]="statusVariants[event.status]">
            {{ t('statuses.' + event.status) }}
          </vx-tag>
          <vx-tag
            data-test="timing"
            outline
            [prependIcon]="timingIcons[event.announcementTiming]"
          >
            {{ t('timings.' + event.announcementTiming) }}
          </vx-tag>
          @if (event.watched) {
            <vx-tag
              data-test="watched"
              prependIcon="visibility"
              variant="secondary"
            >
              {{ t('watched') }}
            </vx-tag>
          }
          @if (event.owned) {
            <vx-tag
              data-test="owned"
              prependIcon="account_balance_wallet"
              variant="primary"
            >
              {{ t('owned') }}
            </vx-tag>
          }
        </span>
      </div>

      <dl
        class="grid shrink-0 grid-cols-3 gap-x-4 gap-y-1 text-right tabular-nums"
        data-test="figures"
      >
        <div class="flex flex-col">
          <dt class="text-muted-foreground text-xs">
            {{ t('eps-estimate') }}
          </dt>
          <dd class="text-sm" data-test="eps-estimate">
            {{ view().estimatedEps ?? t('n-a') }}
          </dd>
        </div>
        <div class="flex flex-col">
          <dt class="text-muted-foreground text-xs">
            {{ t('eps-reported') }}
          </dt>
          <dd class="text-sm font-medium" data-test="eps-reported">
            @if (event.status === 'UPCOMING') {
              <span class="text-muted-foreground">{{ t('pending') }}</span>
            } @else {
              {{ view().reportedEps ?? t('n-a') }}
            }
          </dd>
        </div>
        <div class="flex flex-col">
          <dt class="text-muted-foreground text-xs">{{ t('surprise') }}</dt>
          <dd
            class="text-sm"
            data-test="surprise"
            [class.text-destructive]="view().surpriseSign < 0"
            [class.text-success]="view().surpriseSign > 0"
          >
            @if (event.status === 'UPCOMING') {
              <span class="text-muted-foreground">{{ t('pending') }}</span>
            } @else if (view().surprise !== null) {
              {{ view().surprise }}
              @if (view().surprisePercent !== null) {
                <span class="text-xs"> ({{ view().surprisePercent }}) </span>
              }
            } @else {
              {{ t('n-a') }}
            }
          </dd>
        </div>
        @if (view().hasRevenue) {
          <div class="flex flex-col">
            <dt class="text-muted-foreground text-xs">
              {{ t('revenue-estimate') }}
            </dt>
            <dd class="text-sm" data-test="revenue-estimate">
              {{ view().estimatedRevenue ?? t('n-a') }}
            </dd>
          </div>
          <div class="flex flex-col">
            <dt class="text-muted-foreground text-xs">
              {{ t('revenue-reported') }}
            </dt>
            <dd class="text-sm" data-test="revenue-reported">
              @if (event.status === 'UPCOMING') {
                <span class="text-muted-foreground">
                  {{ t('pending') }}
                </span>
              } @else {
                {{ view().reportedRevenue ?? t('n-a') }}
              }
            </dd>
          </div>
        }
      </dl>
    </ng-container>
  `,
  host: { class: 'flex flex-wrap items-start gap-3' },
})
export class EarningsEventItem {
  readonly view = input.required<EarningsEventView>();

  protected readonly timingIcons = TIMING_ICONS;
  protected readonly statusVariants = STATUS_VARIANTS;
}
