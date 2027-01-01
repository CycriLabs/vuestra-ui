import { Component, computed, inject } from '@angular/core';
import { HasPermission } from '@vuestra/access/shared';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { FilterBar } from '@vuestra/components/filter-bar';
import { Icon } from '@vuestra/components/icon';
import { NotificationBox } from '@vuestra/components/notification';
import { PageEvent } from '@vuestra/components/paginator';
import { SidePanel, SidePanelHeadless } from '@vuestra/components/side-panel';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TransactionDto } from '@vuestra/finances/api';
import { TransactionList } from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import {
  CreateReceiptTransactionDialog,
  CreateReceiptTransactionDialogData,
} from '../../create-receipt-transaction-dialog';
import {
  CreateTransactionDialog,
  CreateTransactionDialogData,
} from '../../create-transaction-dialog';
import {
  CreateTransferDialog,
  CreateTransferDialogData,
} from '../../create-transfer-dialog';
import { injectTransactionCategoryUpdate } from '../../transaction-category-update';
import { TransactionDetailsComponent } from '../../transaction-details';
import { TransactionStats } from './transaction-stats';
import { TransactionsSearch } from './transactions-search';
import { TransactionsStore } from './transactions.store';

@Component({
  selector: 'transactions-overview',
  imports: [
    HasPermission,
    TranslocoDirective,
    Button,
    CardImports,
    Icon,
    FeatureShellActions,
    FilterBar,
    NotificationBox,
    SidePanel,
    SidePanelHeadless,
    TransactionDetailsComponent,
    TransactionList,
    TransactionStats,
    TransactionsSearch,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <ng-container *vxShellActions>
        <button
          disabled
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.more')"
        >
          <vx-icon>more_horiz</vx-icon>
        </button>
        <button disabled variant="outline" vx-button>
          <vx-icon>add</vx-icon> {{ t('sec-transactions.import') }}
        </button>
        @if (canAdd()) {
          <button vx-button (click)="addTransaction()">
            <vx-icon>add</vx-icon> {{ t('sec-transactions.add-transaction') }}
          </button>
          <button variant="outline" vx-button (click)="addTransfer()">
            <vx-icon>swap_horiz</vx-icon>
            {{ t('sec-transactions.add-transfer') }}
          </button>
          <button
            *hasPermission="'ai-nexus.receipts.parse'"
            variant="outline"
            vx-button
            (click)="addReceipt()"
          >
            <vx-icon>add</vx-icon> {{ t('sec-transactions.add-receipt') }}
          </button>
        }
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.refresh')"
          (click)="refresh()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      <transaction-stats
        class="mb-4 block"
        [countLoading]="transactionsLoading()"
        [totalCount]="totalCount()"
        [totals]="totals()"
        [totalsLoading]="totalsLoading()"
      />

      <vx-card>
        <vx-card-content class="flex flex-col gap-4">
          @if (transactionsError()) {
            <vx-notification-box type="error">
              {{ transactionsError() }}
            </vx-notification-box>
          } @else {
            <div class="flex flex-wrap items-center gap-2">
              <transactions-search
                [activeDescendant]="list.activeId()"
                [controls]="list.listboxId"
                (navigate)="list.handleKeydown($event)"
              />
              <vx-filter-bar
                [label]="t('sec-transactions.filter')"
                [state]="filters"
              />
            </div>

            <transaction-list
              #list
              [canAdd]="canAdd()"
              [categories]="categoryUpdate.categories()"
              [loading]="transactionsLoading()"
              [pageIndex]="pageIndex()"
              [pageSize]="pageSize()"
              [paginated]="totalCount() !== null"
              [selectedId]="selectedTransaction()?.id"
              [total]="totalCount() ?? 0"
              [transactions]="transactions()"
              [updatingId]="categoryUpdate.updatingId()"
              [writableAccountIds]="writableIds()"
              (addTransaction)="addTransaction()"
              (changeCategory)="categoryUpdate.update($event)"
              (page)="onPage($event)"
              (selectTransaction)="selectTransaction($event)"
            />
          }
        </vx-card-content>
      </vx-card>

      @defer (on immediate) {
        <vx-side-panel position="right" [opened]="selectedTransaction()">
          <ng-template vxHeadless>
            <transaction-details
              class="block"
              [accounts]="accounts()"
              [transaction]="selectedTransaction()!"
              (closePanel)="deselectTransaction()"
            />
          </ng-template>
        </vx-side-panel>
      }
    </ng-container>
  `,
  providers: [TransactionsStore],
})
export class TransactionsOverview {
  private readonly dialogService = inject(Dialog);
  private readonly accountsStore = inject(AccountsStore);
  private readonly store = inject(TransactionsStore);

  protected readonly accounts = this.accountsStore.entities;
  protected readonly writableIds = this.accountsStore.writableIds;
  /** Transactions can only be added to accounts the user may change. */
  protected readonly canAdd = computed(() => this.writableIds().size > 0);
  protected readonly totalCount = this.store.totalCount;
  protected readonly totals = this.store.totalsData;
  protected readonly totalsLoading = this.store.totalsLoading;
  protected readonly pageIndex = this.store.pageIndex;
  protected readonly pageSize = this.store.pageSize;
  protected readonly transactions = this.store.entities;
  protected readonly transactionsLoading = this.store.loading;
  protected readonly transactionsError = this.store.error;
  protected readonly selectedTransaction = this.store.selectedEntity;
  protected readonly filters = this.store.filters;
  protected readonly categoryUpdate = injectTransactionCategoryUpdate();

  addTransaction() {
    this.dialogService
      .open<boolean, CreateTransactionDialogData>(CreateTransactionDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.refresh());
  }

  addTransfer() {
    this.dialogService
      .open<boolean, CreateTransferDialogData>(CreateTransferDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.refresh());
  }

  /** The dialog reloads the transactions, also when it is cancelled. */
  addReceipt() {
    this.dialogService.open<boolean, CreateReceiptTransactionDialogData>(
      CreateReceiptTransactionDialog
    );
  }

  /** Reloads the balances of the accounts as well. */
  refresh() {
    this.accountsStore.reload();
    this.store.reload();
  }

  onPage($event: PageEvent) {
    this.store.setPage($event);
  }

  selectTransaction(transaction: TransactionDto) {
    this.store.selectEntity(transaction);
  }

  deselectTransaction() {
    this.store.deselectEntity();
  }
}
