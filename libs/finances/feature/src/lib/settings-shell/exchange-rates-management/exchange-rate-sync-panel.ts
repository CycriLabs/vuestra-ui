import { Component, computed, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import {
  ExchangeRateSyncDto,
  ExchangeRateSyncStatus,
} from '@vuestra/finances/api';
import { parseRateDate, syncScope } from '../../exchange-rate-dialog';

const STATUS_VARIANTS: Record<ExchangeRateSyncStatus, TagVariant> = {
  RUNNING: 'info',
  SUCCEEDED: 'success',
  COMPLETED_WITH_ERRORS: 'warning',
  FAILED: 'error',
};

const COUNTS = [
  'retrieved',
  'created',
  'updated',
  'skipped',
  'failed',
] as const;

/**
 * Shows the running or last synchronization of the exchange rates with the
 * central exchange-rate server and offers to start one.
 */
@Component({
  selector: 'exchange-rate-sync-panel',
  imports: [
    Button,
    CardImports,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    SkeletonComponent,
    Tag,
    TranslocoDatePipe,
    TranslocoDirective,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'finances.sec-exchange-rates'"
      aria-labelledby="exchange-rate-sync-title"
      role="region"
    >
      <vx-card-header class="flex-wrap gap-3">
        <vx-card-title id="exchange-rate-sync-title">
          {{ t('sync') }}
        </vx-card-title>
        <vx-card-subtitle class="mt-1.5">
          {{ t('sync-description') }}
        </vx-card-subtitle>
        <button
          vx-button
          [attr.aria-describedby]="
            running() ? 'exchange-rate-sync-state' : null
          "
          [disabled]="!canSynchronize()"
          [loading]="running() || starting()"
          (click)="synchronize.emit()"
        >
          <vx-icon>sync</vx-icon>
          {{ t('sync-action') }}
        </button>
      </vx-card-header>

      <vx-card-content
        aria-live="polite"
        class="flex flex-col gap-3"
        id="exchange-rate-sync-state"
      >
        @if (error(); as error) {
          <vx-notification-box type="error">
            {{ t('errors.sync-status', { error }) }}
          </vx-notification-box>
        } @else if (loading()) {
          <vx-skeleton height="1.25rem" width="60%" />
        } @else if (run(); as run) {
          @let sync = run.sync;
          <div class="flex flex-wrap items-center gap-2">
            <vx-tag [variant]="statusVariant()">
              @if (sync.status === 'RUNNING') {
                <vx-icon class="animate-spin" size="s"
                  >progress_activity</vx-icon
                >
              }
              {{ t('sync-statuses.' + sync.status) }}
            </vx-tag>
            <span class="text-sm">
              {{
                t('sync-run', {
                  trigger: t('sync-triggers.' + sync.trigger),
                  provider: sync.provider,
                  start: run.start | translocoDate: { dateStyle: 'medium' },
                  end: run.end | translocoDate: { dateStyle: 'medium' },
                })
              }}
            </span>
          </div>
          <span class="text-muted-foreground text-xs">
            @if (run.scope; as scope) {
              {{ t(scope.key, scope.params) }} ·
            }
            {{
              t(sync.finishedAt ? 'sync-finished-at' : 'sync-started-at', {
                time:
                  sync.finishedAt ?? sync.startedAt
                  | translocoDate: { dateStyle: 'medium', timeStyle: 'short' },
              })
            }}
          </span>

          <dl class="grid grid-cols-3 gap-2 sm:grid-cols-5">
            @for (count of counts; track count) {
              <div class="bg-muted/50 rounded-lg px-3 py-2">
                <dt class="text-muted-foreground text-xs">
                  {{ t('sync-counts.' + count) }}
                </dt>
                <dd class="text-lg font-semibold">{{ sync[count] }}</dd>
              </div>
            }
          </dl>

          @if (sync.errors.length > 0) {
            <vx-notification-box
              [type]="sync.status === 'FAILED' ? 'error' : 'warning'"
            >
              <ul class="list-inside list-disc">
                @for (message of sync.errors; track $index) {
                  <li>{{ message }}</li>
                }
              </ul>
            </vx-notification-box>
          }
        } @else {
          <span class="text-muted-foreground text-xs">{{
            t('sync-none')
          }}</span>
        }
      </vx-card-content>
    </vx-card>
  `,
})
export class ExchangeRateSyncPanel {
  readonly sync = input<ExchangeRateSyncDto | null>();
  readonly loading = input(false);
  /** Message of a failure to read the status. */
  readonly error = input<string | null>(null);
  /** Whether a synchronization is being started. */
  readonly starting = input(false);

  readonly synchronize = output<void>();

  protected readonly counts = COUNTS;

  protected readonly running = computed(
    () => this.sync()?.status === 'RUNNING'
  );
  protected readonly canSynchronize = computed(
    () => !this.running() && !this.starting() && !this.loading()
  );
  /** The run with its synchronized days as local dates. */
  protected readonly run = computed(() => {
    const sync = this.sync();
    return sync
      ? {
          sync,
          start: parseRateDate(sync.startDate),
          end: parseRateDate(sync.endDate),
          scope: syncScope(sync),
        }
      : null;
  });
  protected readonly statusVariant = computed(() => {
    const status = this.sync()?.status;
    return status ? STATUS_VARIANTS[status] : 'default';
  });
}
