import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { EarningsSyncStatus } from '@vuestra/finances/api';
import { EarningsEventList } from '@vuestra/finances/ui';
import { EarningsFilters } from './earnings-filters';
import { EarningsMonth } from './earnings-month';
import { EarningsStore } from './earnings-store';
import { EarningsWithoutData } from './earnings-without-data';

const SYNC_STATUS_VARIANTS: Record<EarningsSyncStatus, TagVariant> = {
  RUNNING: 'info',
  SUCCEEDED: 'success',
  PARTIALLY_FAILED: 'warning',
  FAILED: 'error',
};

/**
 * Earnings calendar of the watched and owned securities as a list or month,
 * filtered by scope, range and period, with the securities without earnings
 * data and the earnings synchronization.
 */
@Component({
  selector: 'earnings-dashboard',
  imports: [
    Button,
    CardImports,
    EmptyState,
    FeatureShellActions,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    RouterLink,
    SkeletonComponent,
    Tag,
    TranslocoDatePipe,
    TranslocoDirective,
    EarningsEventList,
    EarningsFilters,
    EarningsMonth,
    EarningsWithoutData,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-earnings'">
      <ng-container *vxShellActions>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('refresh')"
          (click)="store.reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      <div class="mb-3 flex flex-wrap items-center gap-3">
        <span class="text-muted-foreground text-xs" data-test="last-updated">
          @if (calendar()?.lastSuccessAt; as lastSuccessAt) {
            {{
              t('last-updated', {
                date:
                  lastSuccessAt
                  | translocoDate: { dateStyle: 'medium', timeStyle: 'short' },
              })
            }}
          } @else if (calendar()) {
            {{ t('never-updated') }}
          }
        </span>
        <div class="grow"></div>
        <div
          aria-live="polite"
          class="flex flex-wrap items-center gap-2"
          data-test="sync-state"
        >
          @if (store.sync(); as run) {
            <vx-tag [variant]="syncStatusVariants[run.status]">
              @if (run.status === 'RUNNING') {
                <vx-icon class="animate-spin" size="s">
                  progress_activity
                </vx-icon>
              }
              {{ t('sync-statuses.' + run.status) }}
            </vx-tag>
            @if (run.finishedAt) {
              <span class="text-muted-foreground text-xs">
                {{
                  t('sync-result', {
                    succeeded: run.succeeded,
                    skipped: run.skipped,
                    failed: run.failed,
                    time:
                      run.finishedAt | translocoDate: { timeStyle: 'short' },
                  })
                }}
              </span>
            }
          }
        </div>
        <button
          data-test="synchronize"
          vx-button
          [disabled]="store.synchronizing()"
          [loading]="store.synchronizing()"
          (click)="store.synchronize()"
        >
          <vx-icon>sync</vx-icon> {{ t('sync-action') }}
        </button>
      </div>

      <earnings-filters class="mb-3" />

      @if (store.error(); as error) {
        <vx-notification-box class="mb-3" data-test="error" type="error">
          <div class="flex flex-wrap items-center gap-3">
            <span class="grow">{{ error }}</span>
            <button
              size="sm"
              variant="outline"
              vx-button
              (click)="store.reload()"
            >
              {{ t('retry') }}
            </button>
          </div>
        </vx-notification-box>
      }

      @if (calendar(); as calendar) {
        @if (
          !calendar.events.length && !calendar.securitiesWithoutData.length
        ) {
          <vx-card>
            <vx-card-content>
              <vx-empty-state
                data-test="empty"
                icon="event_upcoming"
                [text]="t('empty.text')"
                [title]="t('empty.title')"
              >
                <a
                  routerLink="/finances/watchlist"
                  slot="actions"
                  variant="outline"
                  vx-button
                >
                  <vx-icon>visibility</vx-icon> {{ t('empty.action') }}
                </a>
              </vx-empty-state>
            </vx-card-content>
          </vx-card>
        } @else {
          <div class="flex flex-col gap-3" [class.opacity-60]="store.stale()">
            @if (store.view() === 'month') {
              <vx-card>
                <vx-card-content>
                  <earnings-month
                    [events]="store.events()"
                    [month]="store.month()"
                    [selected]="selectedDay()"
                    (daySelect)="store.selectDay($event)"
                    (monthChange)="store.setMonth($event)"
                  />
                </vx-card-content>
              </vx-card>
            }
            <vx-card>
              <vx-card-header class="flex-wrap gap-3">
                <vx-card-title>{{ t('events-title') }}</vx-card-title>
                @if (selectedDay(); as day) {
                  <vx-tag
                    data-test="day-filter"
                    removable
                    [removeLabel]="t('show-all')"
                    (removed)="store.selectDay(null)"
                  >
                    {{ day | translocoDate: { dateStyle: 'medium' } }}
                  </vx-tag>
                }
              </vx-card-header>
              <vx-card-content>
                <earnings-event-list [events]="store.dayEvents()" />
              </vx-card-content>
            </vx-card>
            @if (calendar.securitiesWithoutData.length) {
              <vx-card data-test="without-data">
                <vx-card-header>
                  <vx-card-title>{{ t('without-data.title') }}</vx-card-title>
                  <vx-card-subtitle>
                    {{ t('without-data.subtitle') }}
                  </vx-card-subtitle>
                </vx-card-header>
                <vx-card-content>
                  <earnings-without-data
                    [securities]="calendar.securitiesWithoutData"
                  />
                </vx-card-content>
              </vx-card>
            }
          </div>
        }
      } @else if (store.loading()) {
        <div class="flex flex-col gap-3" data-test="loading">
          <vx-skeleton height="80px" width="100%" />
          <vx-skeleton height="80px" width="100%" />
          <vx-skeleton height="80px" width="100%" />
        </div>
      }
    </ng-container>
  `,
  providers: [EarningsStore],
})
export class EarningsDashboard {
  protected readonly store = inject(EarningsStore);

  protected readonly syncStatusVariants = SYNC_STATUS_VARIANTS;
  protected readonly calendar = this.store.calendar;

  /** The selected day of the month view as local date. */
  protected readonly selectedDay = computed(() => {
    const day = this.store.day();
    if (!day) {
      return null;
    }
    const [year, month, date] = day.split('-').map(Number);
    return new Date(year, month - 1, date);
  });
}
