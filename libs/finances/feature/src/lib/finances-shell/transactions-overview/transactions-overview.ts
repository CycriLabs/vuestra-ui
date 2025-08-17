import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  MatButton,
  MatIconButton,
  MatMiniFabButton,
} from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { PageEvent } from '@angular/material/paginator';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { SidePanelComponent } from '@eam-js/components/side-panel';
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
import { TransactionDetailsComponent } from '../../transaction-details';
import { TransactionsFilterBar } from './transactions-filter-bar';
import { TransactionsStore } from './transactions.store';

@Component({
  imports: [
    CurrencyPipe,
    TranslocoDirective,
    MatButton,
    MatCard,
    MatCardContent,
    MatDialogModule,
    MatIconButton,
    MatMiniFabButton,
    MatIcon,
    HeadingActionsPortalComponent,
    NotificationComponent,
    SidePanelComponent,
    TransactionsFilterBar,
    TransactionDetailsComponent,
    TransactionList,
  ],
  templateUrl: './transactions-overview.html',
  selector: 'transactions-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TransactionsStore],
})
export class TransactionsOverview {
  private readonly dialogService = inject(MatDialog);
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
      .open<CreateTransactionDialog, CreateTransactionDialogData, boolean>(
        CreateTransactionDialog
      )
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  addReceipt() {
    this.dialogService
      .open<
        CreateReceiptTransactionDialog,
        CreateReceiptTransactionDialogData,
        boolean
      >(CreateReceiptTransactionDialog)
      .afterClosed()
      .pipe(truthy())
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
