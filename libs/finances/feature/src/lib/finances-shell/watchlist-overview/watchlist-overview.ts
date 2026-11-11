import { Component, computed, inject, Injector } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { Tooltip } from '@vuestra/components/tooltip';
import {
  CellDef,
  DataTable,
  RowDetailDef,
  TableColumn,
} from '@vuestra/components/table';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoCurrencyPipe, TranslocoDatePipe } from '@vuestra/core/l10n';
import {
  AddWatchlistEntryDto,
  SecurityPriceSyncStatus,
  WatchlistEntryDto,
} from '@vuestra/finances/api';
import { SecurityAvatar } from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import {
  AddToWatchlistDialog,
  AddToWatchlistDialogData,
} from '../../add-to-watchlist-dialog';
import { parseRateDate } from '../../exchange-rate-dialog';
import { WatchlistEntryDetails } from './watchlist-entry-details';
import {
  WatchlistEntryGroupsDialog,
  WatchlistEntryGroupsDialogData,
} from './watchlist-entry-groups-dialog';
import {
  WatchlistEntryNotesDialog,
  WatchlistEntryNotesDialogData,
  WatchlistEntryNotesDialogResult,
} from './watchlist-entry-notes-dialog';
import { WatchlistGroupsDialog } from './watchlist-groups-dialog';
import { priceState } from './watchlist-model';
import { WatchlistGroupFilter } from './watchlist-group-filter';
import { UNGROUPED, WatchlistStore } from './watchlist.store';

const I18N = 'finances.sec-watchlist';

/** Number of characters of a note shown in the table. */
const NOTE_PREVIEW_LENGTH = 120;

const SYNC_STATUS_VARIANTS: Record<SecurityPriceSyncStatus, TagVariant> = {
  RUNNING: 'info',
  SUCCEEDED: 'success',
  COMPLETED_WITH_ERRORS: 'warning',
  FAILED: 'error',
};

/**
 * Securities the user watches with their latest prices; a row expands to the
 * key figures and the last sync error of the security. A started price
 * synchronization is followed until it finished; its result is shown as a
 * toast and the entries are reloaded.
 */
@Component({
  selector: 'watchlist-overview',
  imports: [
    Button,
    CardImports,
    CellDef,
    DataTable,
    EmptyState,
    FeatureShellActions,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    RowDetailDef,
    SecurityAvatar,
    WatchlistGroupFilter,
    Tag,
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    TranslocoDirective,
    Tooltip,
    WatchlistEntryDetails,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-watchlist'">
      <ng-container *vxShellActions>
        <button vx-button (click)="onAdd()">
          <vx-icon>add</vx-icon> {{ t('add-security') }}
        </button>
        <button
          variant="outline"
          vx-button
          [disabled]="!canSynchronize()"
          [loading]="synchronizing()"
          (click)="onSynchronize()"
        >
          <vx-icon>sync</vx-icon> {{ t('sync-action') }}
        </button>
        <button
          variant="outline"
          vx-button
          [disabled]="!store.watchlist.isSuccess()"
          (click)="onManageGroups()"
        >
          <vx-icon>folder</vx-icon> {{ t('groups.manage') }}
        </button>
      </ng-container>

      @if (store.watchlist.isSuccess() && store.groups().length > 0) {
        <watchlist-group-filter class="mb-3" data-test="group-filter" />
      }

      <vx-card role="region" [attr.aria-label]="t('title')">
        <vx-card-header class="flex-wrap gap-3">
          <div
            aria-live="polite"
            class="flex grow flex-wrap items-center gap-2"
            id="watchlist-sync-state"
          >
            @if (store.sync.data(); as run) {
              @if (run.status !== 'RUNNING' || store.syncRunning()) {
                <vx-tag [variant]="syncStatusVariants[run.status]">
                  @if (run.status === 'RUNNING') {
                    <vx-icon class="animate-spin" size="s"
                      >progress_activity</vx-icon
                    >
                  }
                  {{ t('sync-statuses.' + run.status) }}
                </vx-tag>
              }
            }
            <span class="text-muted-foreground text-xs">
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
        } @else if (
          store.watchlist.isSuccess() && store.filteredEntries().length === 0
        ) {
          <vx-card-content>
            <vx-empty-state
              icon="filter_list_off"
              size="small"
              [text]="t('groups.empty-description')"
              [title]="
                t(
                  store.selectedGroup() === UNGROUPED
                    ? 'groups.empty-ungrouped'
                    : 'groups.empty-group'
                )
              "
            >
              <div slot="actions">
                <button
                  variant="outline"
                  vx-button
                  (click)="store.selectGroup(null)"
                >
                  {{ t('groups.show-all') }}
                </button>
              </div>
            </vx-empty-state>
          </vx-card-content>
        } @else {
          <vx-data-table
            [columns]="columns()"
            [data]="store.filteredEntries()"
            [loading]="store.watchlist.isFetching()"
            [loadingLabel]="I18N + '.loading'"
            [paginate]="false"
            [rowId]="rowId"
          >
            <ng-template let-entry vxCellDef="name">
              <span class="flex items-center gap-2">
                <security-avatar
                  size="s"
                  [hasIcon]="entry.security.hasIcon"
                  [name]="entry.security.name"
                  [securityId]="entry.security.id"
                  [ticker]="entry.security.ticker"
                />
                <span class="font-medium">{{ entry.security.name }}</span>
                @if (entry.notes; as notes) {
                  <vx-icon
                    class="text-muted-foreground"
                    data-test="note-indicator"
                    size="s"
                    tabindex="0"
                    [label]="t('notes.indicator', { note: notePreview(notes) })"
                    [vxTooltip]="notePreview(notes)"
                    >sticky_note_2</vx-icon
                  >
                }
              </span>
            </ng-template>

            <ng-template let-entry vxCellDef="groups">
              <span class="flex flex-wrap gap-1">
                @for (groupId of entry.groupIds; track groupId) {
                  @if (store.groupsById().get(groupId); as group) {
                    <vx-tag>{{ group.name }}</vx-tag>
                  }
                }
              </span>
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
                <span
                  class="text-muted-foreground text-xs"
                  [attr.aria-label]="t('no-price')"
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
                    <span class="text-muted-foreground text-xs">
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
              <span class="flex justify-end">
                @if (store.groups().length > 0) {
                  <button
                    variant="none"
                    vx-button
                    [attr.aria-label]="
                      t('groups.assign', { ticker: entry.security.ticker })
                    "
                    [loading]="assigning(entry)"
                    (click)="onEditGroups(entry)"
                  >
                    <vx-icon>folder</vx-icon>
                  </button>
                }
                <button
                  variant="none"
                  vx-button
                  [attr.aria-label]="
                    t(entry.notes ? 'notes.edit' : 'notes.add', {
                      ticker: entry.security.ticker,
                    })
                  "
                  [loading]="savingNote(entry)"
                  (click)="onEditNote(entry)"
                >
                  <vx-icon>edit_note</vx-icon>
                </button>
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
              </span>
            </ng-template>

            <ng-template let-entry vxRowDetailDef>
              <watchlist-entry-details [entry]="entry" />
            </ng-template>
          </vx-data-table>
        }
      </vx-card>
    </ng-container>
  `,
  providers: [WatchlistStore],
})
export class WatchlistOverview {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  protected readonly store = inject(WatchlistStore);

  protected readonly I18N = I18N;
  protected readonly priceState = priceState;
  protected readonly parseDate = parseRateDate;
  protected readonly syncStatusVariants = SYNC_STATUS_VARIANTS;
  protected readonly UNGROUPED = UNGROUPED;

  private readonly allColumns: TableColumn<WatchlistEntryDto>[] = [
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
      id: 'groups',
      header: `${I18N}.groups.column`,
      template: 'groups',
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
      width: '8rem',
    },
  ];

  /** The columns; the groups only while there are groups. */
  protected readonly columns = computed(() =>
    this.store.groups().length > 0
      ? this.allColumns
      : this.allColumns.filter(column => column.id !== 'groups')
  );

  protected readonly synchronizing = computed(
    () => this.store.syncMutation.isPending() || this.store.syncRunning()
  );

  protected readonly canSynchronize = computed(
    () =>
      !this.synchronizing() &&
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

  /** The beginning of a note, for the indicator in the table. */
  protected notePreview(notes: string): string {
    const flat = notes.replace(/\s+/g, ' ');
    return flat.length > NOTE_PREVIEW_LENGTH
      ? `${flat.slice(0, NOTE_PREVIEW_LENGTH).trimEnd()}…`
      : flat;
  }

  protected savingNote(entry: WatchlistEntryDto): boolean {
    return (
      this.store.updateNotesMutation.isPending() &&
      this.store.updateNotesMutation.variables()?.entry.id === entry.id
    );
  }

  protected assigning(entry: WatchlistEntryDto): boolean {
    return (
      this.store.updateEntryGroupsMutation.isPending() &&
      this.store.updateEntryGroupsMutation.variables()?.entry.id === entry.id
    );
  }

  /** Adds a security, in the group of the filter unless changed. */
  onAdd() {
    const group = this.store.selectedGroup();
    this.dialogService
      .open<AddWatchlistEntryDto | null, AddToWatchlistDialogData>(
        AddToWatchlistDialog,
        {
          data: {
            watchedIds: this.store.entries().map(entry => entry.securityId),
            groups: this.store.groups(),
            groupIds: group && group !== UNGROUPED ? [group] : [],
          },
          width: '640px',
        }
      )
      .closed.pipe(truthy())
      .subscribe(entry => this.store.addMutation.mutate(entry));
  }

  onEditNote(entry: WatchlistEntryDto) {
    this.dialogService
      .open<
        WatchlistEntryNotesDialogResult | null,
        WatchlistEntryNotesDialogData
      >(WatchlistEntryNotesDialog, {
        data: {
          name: entry.security.name,
          ticker: entry.security.ticker,
          notes: entry.notes ?? null,
        },
        width: '560px',
      })
      .closed.pipe(truthy())
      .subscribe(({ notes }) => {
        if (notes !== (entry.notes ?? null)) {
          this.store.updateNotesMutation.mutate({ entry, notes });
        }
      });
  }

  onEditGroups(entry: WatchlistEntryDto) {
    this.dialogService
      .open<string[] | null, WatchlistEntryGroupsDialogData>(
        WatchlistEntryGroupsDialog,
        {
          data: {
            name: entry.security.name,
            ticker: entry.security.ticker,
            groups: this.store.groups(),
            groupIds: entry.groupIds,
          },
          width: '480px',
        }
      )
      .closed.pipe(truthy())
      .subscribe(groupIds =>
        this.store.updateEntryGroupsMutation.mutate({ entry, groupIds })
      );
  }

  onManageGroups() {
    this.dialogService.open<void>(WatchlistGroupsDialog, {
      injector: this.injector,
      width: '560px',
    });
  }

  onSynchronize() {
    if (this.canSynchronize()) {
      this.store.syncMutation.mutate();
    }
  }

  onRemove(entry: WatchlistEntryDto) {
    this.confirmationService
      .open({
        title: `${I18N}.remove-title`,
        message: `${I18N}.remove-message`,
        params: { name: entry.security.name, ticker: entry.security.ticker },
      })
      .pipe(truthy())
      .subscribe(() => this.store.removeMutation.mutate(entry));
  }
}
