import { Component, computed, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Dialog } from '@eam-js/components/dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import {
  CellDef,
  DataTable,
  RowDetailDef,
  TableColumn,
} from '@eam-js/components/table';
import { Tag } from '@eam-js/components/tag';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TranslocoCurrencyPipe, TranslocoDatePipe } from '@eam-js/core/l10n';
import { WatchlistEntryDto } from '@eam-js/finances/api';
import { SecurityKeyFigures } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import {
  AddToWatchlistDialog,
  AddToWatchlistDialogData,
} from '../../add-to-watchlist-dialog';
import { parseRateDate } from '../../exchange-rate-dialog';
import { priceState } from './watchlist-model';
import { WatchlistStore } from './watchlist.store';

const I18N = 'finances.sec-watchlist';

/**
 * Securities the user watches with their latest prices; a row expands to the
 * key figures and the last sync error of the security. Shows mock data until
 * the watchlist is attached to the API (CycriLabs/eam-js#468).
 */
@Component({
  selector: 'watchlist-overview',
  imports: [
    Button,
    CardImports,
    CellDef,
    DataTable,
    EmptyState,
    HeadingActionsPortalComponent,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    RowDetailDef,
    SecurityKeyFigures,
    Tag,
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-watchlist'">
      <vx-heading-actions-portal id="finances-shell-actions__portal">
        <button variant="outline" vx-button (click)="onAdd()">
          <vx-icon>add</vx-icon> {{ t('add-security') }}
        </button>
        <button
          vx-button
          [disabled]="!canSynchronize()"
          [loading]="store.syncMutation.isPending()"
          (click)="onSynchronize()"
        >
          <vx-icon>sync</vx-icon> {{ t('sync-action') }}
        </button>
      </vx-heading-actions-portal>

      <vx-card role="region" [attr.aria-label]="t('title')">
        <vx-card-header class="flex-wrap gap-3">
          <div
            aria-live="polite"
            class="flex grow flex-wrap items-center gap-2"
            id="watchlist-sync-state"
          >
            @if (store.syncMutation.isPending()) {
              <vx-tag variant="info">
                <vx-icon class="animate-spin" size="s"
                  >progress_activity</vx-icon
                >
                {{ t('sync-statuses.running') }}
              </vx-tag>
            } @else if (store.syncMutation.isError()) {
              <vx-tag variant="error">{{ t('sync-statuses.failed') }}</vx-tag>
            } @else if (store.syncMutation.isSuccess()) {
              <vx-tag variant="success">
                {{ t('sync-statuses.succeeded') }}
              </vx-tag>
            }
            <span class="vx-text-muted-xs">
              @if (store.lastSuccessfulSyncAt(); as syncedAt) {
                {{
                  t('last-sync', {
                    time:
                      syncedAt
                      | translocoDate
                        : { dateStyle: 'medium', timeStyle: 'short' },
                  })
                }}
              } @else if (store.watchlist.isSuccess()) {
                {{ t('last-sync-none') }}
              }
            </span>
          </div>
        </vx-card-header>

        @if (store.syncMutation.error(); as error) {
          <vx-card-content>
            <vx-notification-box type="error">
              {{ t('errors.sync', { error: error.message }) }}
            </vx-notification-box>
          </vx-card-content>
        }

        @if (store.watchlist.error(); as error) {
          <vx-card-content>
            <vx-notification-box type="error">
              <div class="flex flex-wrap items-center gap-3">
                <span class="grow">
                  {{ t('errors.load', { error: error.message }) }}
                </span>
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
          </vx-card-content>
        } @else if (
          store.watchlist.isSuccess() && store.entries().length === 0
        ) {
          <vx-card-content>
            <vx-empty-state
              icon="visibility"
              size="small"
              [text]="t('empty-description')"
              [title]="t('empty')"
            >
              <div slot="actions">
                <button vx-button (click)="onAdd()">
                  <vx-icon>add</vx-icon> {{ t('add-security') }}
                </button>
              </div>
            </vx-empty-state>
          </vx-card-content>
        } @else {
          <vx-data-table
            [columns]="columns"
            [data]="store.entries()"
            [loading]="store.watchlist.isFetching()"
            [loadingLabel]="I18N + '.loading'"
            [paginate]="false"
            [rowId]="rowId"
          >
            <ng-template let-entry vxCellDef="name">
              <span class="font-medium">{{ entry.security.name }}</span>
            </ng-template>

            <ng-template let-entry vxCellDef="price">
              @if (entry.price; as price) {
                <span class="font-medium whitespace-nowrap tabular-nums">
                  {{
                    price.value
                      | translocoCurrency: 'symbol' : {} : price.currency
                  }}
                </span>
              } @else {
                <span class="vx-text-muted-xs" [attr.aria-label]="t('no-price')"
                  >–</span
                >
              }
            </ng-template>

            <ng-template let-entry vxCellDef="priceDate">
              @if (entry.price; as price) {
                <span class="flex flex-col whitespace-nowrap">
                  <span>
                    {{
                      parseDate(price.date)
                        | translocoDate: { dateStyle: 'medium' }
                    }}
                  </span>
                  @if (price.time; as time) {
                    <span class="vx-text-muted-xs">
                      {{ time | translocoDate: { timeStyle: 'short' } }}
                    </span>
                  }
                </span>
              }
            </ng-template>

            <ng-template let-entry vxCellDef="status">
              @switch (priceState(entry)) {
                @case ('stale') {
                  <vx-tag prependIcon="history" variant="warning">
                    {{ t('price-states.stale') }}
                  </vx-tag>
                }
                @case ('unavailable') {
                  <vx-tag prependIcon="block" variant="error">
                    {{ t('price-states.unavailable') }}
                  </vx-tag>
                }
              }
            </ng-template>

            <ng-template let-entry vxCellDef="actions">
              <button
                variant="none"
                vx-button
                [attr.aria-label]="
                  t('remove', { ticker: entry.security.ticker })
                "
                [disabled]="store.removeMutation.isPending()"
                [loading]="removing(entry)"
                (click)="onRemove(entry)"
              >
                <vx-icon>delete</vx-icon>
              </button>
            </ng-template>

            <ng-template let-entry vxRowDetailDef>
              <div class="flex flex-col gap-3 py-2">
                @if (entry.keyFigures; as keyFigures) {
                  <security-key-figures [fundamentals]="keyFigures" />
                } @else {
                  <span class="vx-text-muted-xs">
                    {{ t('no-key-figures') }}
                  </span>
                }
                @if (entry.lastSyncError; as error) {
                  <vx-notification-box type="error">
                    {{ t('last-sync-error', { error }) }}
                  </vx-notification-box>
                }
              </div>
            </ng-template>
          </vx-data-table>
        }
      </vx-card>
    </ng-container>
  `,
  providers: [WatchlistStore],
})
export class WatchlistOverview {
  private readonly dialogService = inject(Dialog);
  protected readonly store = inject(WatchlistStore);

  protected readonly I18N = I18N;
  protected readonly priceState = priceState;
  protected readonly parseDate = parseRateDate;

  protected readonly columns: TableColumn<WatchlistEntryDto>[] = [
    {
      id: 'name',
      header: `${I18N}.name`,
      template: 'name',
      sortable: true,
      value: entry => entry.security.name,
    },
    {
      id: 'ticker',
      header: `${I18N}.ticker`,
      sortable: true,
      value: entry => entry.security.ticker,
    },
    {
      id: 'isin',
      header: `${I18N}.isin`,
      value: entry => entry.security.isin,
    },
    {
      id: 'price',
      header: `${I18N}.price`,
      template: 'price',
      align: 'end',
    },
    {
      id: 'priceDate',
      header: `${I18N}.price-date`,
      template: 'priceDate',
      sortable: true,
      value: entry => entry.price?.time ?? entry.price?.date,
    },
    {
      id: 'status',
      header: `${I18N}.status`,
      template: 'status',
    },
    {
      id: 'actions',
      header: `${I18N}.actions`,
      template: 'actions',
      align: 'end',
      width: '4rem',
    },
  ];

  protected readonly canSynchronize = computed(
    () =>
      !this.store.syncMutation.isPending() &&
      this.store.watchlist.isSuccess() &&
      this.store.entries().length > 0
  );

  protected readonly rowId = (entry: WatchlistEntryDto) => entry.id;

  protected removing(entry: WatchlistEntryDto): boolean {
    return (
      this.store.removeMutation.isPending() &&
      this.store.removeMutation.variables()?.id === entry.id
    );
  }

  onAdd() {
    this.dialogService
      .open<string | null, AddToWatchlistDialogData>(AddToWatchlistDialog, {
        data: {
          watchedIds: this.store.entries().map(entry => entry.securityId),
        },
        width: '640px',
      })
      .closed.pipe(truthy())
      .subscribe(securityId => this.store.addMutation.mutate(securityId));
  }

  onSynchronize() {
    if (this.canSynchronize()) {
      this.store.syncMutation.mutate();
    }
  }

  onRemove(entry: WatchlistEntryDto) {
    this.store.removeMutation.mutate(entry);
  }
}
