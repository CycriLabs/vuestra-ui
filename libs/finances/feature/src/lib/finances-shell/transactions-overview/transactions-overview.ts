import { Component, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Dialog } from '@eam-js/components/dialog';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { NotificationBox } from '@eam-js/components/notification';
import { PageEvent } from '@eam-js/components/paginator';
import { SidePanel, SidePanelHeadless } from '@eam-js/components/side-panel';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TransactionDto } from '@eam-js/finances/api';
import { TransactionList } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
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
import { TransactionDetailsComponent } from '../../transaction-details';
import { TransactionStats } from './transaction-stats';
import { TransactionsFilterBar } from './transactions-filter-bar';
import { TransactionsStore } from './transactions.store';

@Component({
  selector: 'transactions-overview',
  imports: [
    TranslocoDirective,
    Button,
    CardImports,
    Icon,
    HeadingActionsPortalComponent,
    NotificationBox,
    SidePanel,
    SidePanelHeadless,
    TransactionsFilterBar,
    TransactionDetailsComponent,
    TransactionList,
    TransactionStats,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button disabled eamx-button variant="outline">
          <eamx-icon>more_horiz</eamx-icon>
        </button>
        <button disabled eamx-button variant="outline">
          <eamx-icon>add</eamx-icon> {{ t('sec-transactions.import') }}
        </button>
        <button eamx-button (click)="addTransaction()">
          <eamx-icon>add</eamx-icon> {{ t('sec-transactions.add-transaction') }}
        </button>
        <button eamx-button (click)="addTransfer()">
          <eamx-icon>swap_horiz</eamx-icon>
          {{ t('sec-transactions.add-transfer') }}
        </button>
        <button eamx-button (click)="addReceipt()">
          <eamx-icon>add</eamx-icon> {{ t('sec-transactions.add-receipt') }}
        </button>
        <button eamx-button (click)="refresh()">
          <eamx-icon>refresh</eamx-icon>
        </button>
      </eamx-heading-actions-portal>

      <transaction-stats
        class="mb-4 block"
        [credit]="2430.0"
        [debit]="3000.0"
        [totalCount]="totalCount()"
      />

      <eamx-card>
        <eamx-card-content class="flex flex-col gap-4">
          @if (transactionsError()) {
            <eamx-notification-box type="error">
              {{ transactionsError() }}
            </eamx-notification-box>
          } @else {
            <transactions-filter-bar
              [activeDescendant]="list.activeId()"
              [controls]="list.listboxId"
              (navigate)="list.handleKeydown($event)"
            />

            <transaction-list
              #list
              [loading]="transactionsLoading()"
              [pageIndex]="pageIndex()"
              [pageSize]="pageSize()"
              [selectedId]="selectedTransaction()?.id"
              [total]="totalCount()"
              [transactions]="transactions()"
              (addTransaction)="addTransaction()"
              (page)="onPage($event)"
              (selectTransaction)="selectTransaction($event)"
            />
          }
        </eamx-card-content>
      </eamx-card>

      @defer (on immediate) {
        <eamx-side-panel position="right" [opened]="selectedTransaction()">
          <ng-template headless>
            <transaction-details
              class="block"
              [accounts]="accounts()"
              [transaction]="selectedTransaction()!"
              (closePanel)="deselectTransaction()"
            />
          </ng-template>
        </eamx-side-panel>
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
  protected readonly totalCount = this.store.totalCount;
  protected readonly pageIndex = this.store.pageIndex;
  protected readonly pageSize = this.store.pageSize;
  protected readonly transactions = this.store.entities;
  protected readonly transactionsLoading = this.store.loading;
  protected readonly transactionsError = this.store.error;
  protected readonly selectedTransaction = this.store.selectedEntity;

  addTransaction() {
    this.dialogService
      .open<boolean, CreateTransactionDialogData>(CreateTransactionDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  addTransfer() {
    this.dialogService
      .open<boolean, CreateTransferDialogData>(CreateTransferDialog)
      .closed.pipe(truthy())
      .subscribe(() => {
        // both balances change
        this.accountsStore.reload();
        this.store.reload();
      });
  }

  addReceipt() {
    this.dialogService
      .open<boolean, CreateReceiptTransactionDialogData>(
        CreateReceiptTransactionDialog
      )
      .closed.pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  refresh() {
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
