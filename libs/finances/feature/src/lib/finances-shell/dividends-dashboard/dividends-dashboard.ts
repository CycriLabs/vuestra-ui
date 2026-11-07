import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { DividendSyncStatus } from '@vuestra/finances/api';
import {
  DividendChart,
  DividendPaymentList,
  DividendSummary,
  YearNavigator,
} from '@vuestra/finances/ui';
import { DividendsStore } from './dividends-store';

const SYNC_STATUS_VARIANTS: Record<DividendSyncStatus, TagVariant> = {
  RUNNING: 'info',
  SUCCEEDED: 'success',
  PARTIALLY_FAILED: 'warning',
  FAILED: 'error',
};

/**
 * Dividends of a year per month, received and forecast, with the payments of
 * the year or of a clicked month.
 */
@Component({
  selector: 'dividends-dashboard',
  imports: [
    SelectButtonImports,
    Button,
    CardImports,
    EmptyState,
    FeatureShellActions,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    SkeletonComponent,
    Tag,
    TranslocoDatePipe,
    TranslocoDirective,
    DividendChart,
    DividendPaymentList,
    DividendSummary,
    YearNavigator,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-dividends'">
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
        <year-navigator
          [max]="report()?.availableYears?.to ?? null"
          [min]="report()?.availableYears?.from ?? null"
          [year]="store.year()"
          (yearChange)="store.setYear($event)"
        />
        <vx-select-button [attr.aria-label]="t('mode')" [(value)]="store.mode">
          <vx-select-button-option value="net">
            {{ t('modes.net') }}
          </vx-select-button-option>
          <vx-select-button-option value="gross">
            {{ t('modes.gross') }}
          </vx-select-button-option>
        </vx-select-button>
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

      @if (report(); as report) {
        @if (!report.availableYears) {
          <vx-card>
            <vx-card-content>
              <vx-empty-state
                data-test="empty"
                icon="savings"
                [text]="t('empty.text')"
                [title]="t('empty.title')"
              />
            </vx-card-content>
          </vx-card>
        } @else {
          <div
            class="mb-3 grid gap-3 lg:grid-cols-3"
            [class.opacity-60]="store.stale()"
          >
            <vx-card class="lg:col-span-2">
              <vx-card-header>
                <vx-card-title>{{ t('per-month') }}</vx-card-title>
                <vx-card-subtitle>{{
                  t('per-month-subtitle')
                }}</vx-card-subtitle>
              </vx-card-header>
              <vx-card-content>
                <dividend-chart
                  [currency]="report.currency"
                  [mode]="store.mode()"
                  [months]="report.months"
                  (monthClick)="store.selectMonth($event)"
                />
              </vx-card-content>
            </vx-card>
            <vx-card>
              <vx-card-content>
                <dividend-summary [mode]="store.mode()" [report]="report" />
              </vx-card-content>
            </vx-card>
          </div>

          <vx-card [class.opacity-60]="store.stale()">
            <vx-card-header class="flex-wrap gap-3">
              <vx-card-title>{{ t('payments-title') }}</vx-card-title>
              @if (selectedMonth(); as month) {
                <vx-tag
                  data-test="month-filter"
                  removable
                  (removed)="store.selectMonth(null)"
                >
                  {{
                    month | translocoDate: { month: 'long', year: 'numeric' }
                  }}
                </vx-tag>
              }
            </vx-card-header>
            <vx-card-content>
              <dividend-payment-list
                [currency]="report.currency"
                [mode]="store.mode()"
                [month]="store.month()"
                [payments]="report.payments"
              />
            </vx-card-content>
          </vx-card>
        }
      } @else if (store.loading()) {
        <div class="mb-3 grid gap-3 lg:grid-cols-3" data-test="loading">
          <vx-skeleton class="lg:col-span-2" height="340px" width="100%" />
          <vx-skeleton height="340px" width="100%" />
        </div>
        <vx-skeleton height="200px" width="100%" />
      }
    </ng-container>
  `,
  providers: [DividendsStore],
})
export class DividendsDashboard {
  protected readonly store = inject(DividendsStore);

  protected readonly syncStatusVariants = SYNC_STATUS_VARIANTS;
  protected readonly report = this.store.report;

  /** First day of the selected month. */
  protected readonly selectedMonth = computed(() => {
    const month = this.store.month();
    if (!month) {
      return null;
    }
    const [year, monthOfYear] = month.split('-').map(Number);
    return new Date(year, monthOfYear - 1, 1);
  });
}
