import { Component, computed, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { EmptyState } from '@eam-js/components/empty-state';
import { FeatureShellActions } from '@eam-js/components/feature-shell-container';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { Tag, TagVariant } from '@eam-js/components/tag';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TranslocoDatePipe } from '@eam-js/core/l10n';
import { DividendSyncStatus } from '@eam-js/finances/api';
import {
  DividendChart,
  DividendPaymentList,
  DividendSummary,
  YearNavigator,
} from '@eam-js/finances/ui';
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
    Button,
    CardImports,
    EmptyState,
    FeatureShellActions,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    RadioButton,
    RadioGroup,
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
        <span class="sr-only" id="dividend-mode">{{ t('mode') }}</span>
        <vx-radio-group
          ariaLabelledby="dividend-mode"
          orientation="horizontal"
          [(value)]="store.mode"
        >
          <vx-radio-button value="net">{{ t('modes.net') }}</vx-radio-button>
          <vx-radio-button value="gross">
            {{ t('modes.gross') }}
          </vx-radio-button>
        </vx-radio-group>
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
              <span class="vx-text-muted-xs">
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
