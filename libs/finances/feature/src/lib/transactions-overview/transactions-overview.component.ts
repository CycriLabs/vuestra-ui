import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  MatButton,
  MatIconButton,
  MatMiniFabButton,
} from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { PageEvent } from '@angular/material/paginator';
import { NotificationComponent } from '@eam-js/components/notification';
import { SidepanelComponent } from '@eam-js/components/sidepanel';
import { TransactionDto } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../accounts.store';
import { CreateReceiptTransactionDialogComponent } from '../create-receipt-transaction-dialog/create-receipt-transaction-dialog.component';
import {
  CreateTransactionDialogComponent,
  CreateTransactionDialogData,
} from '../create-transaction-dialog/create-transaction-dialog.component';
import { FinancesShellActionBarComponent } from '../finances-shell/finances-shell-action-bar.component';
import { DateRangeFilterComponent } from '../ui/date-range-filter/date-range-filter.component';
import { TransactionListComponent } from '../ui/transaction-list/transaction-list.component';
import { TransactionDetailsComponent } from './transaction-details/transaction-details.component';
import { TransactionsStore } from './transactions.store';

@Component({
  imports: [
    CurrencyPipe,
    MatButton,
    MatMiniFabButton,
    MatIconButton,
    MatCard,
    MatCardContent,
    MatIcon,
    SidepanelComponent,
    NotificationComponent,
    TransactionDetailsComponent,
    TransactionListComponent,
    FinancesShellActionBarComponent,
    DateRangeFilterComponent,
  ],
  selector: 'transactions-overview',
  templateUrl: './transactions-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TransactionsStore],
})
export class TransactionsOverviewComponent {
  #dialogService = inject(MatDialog);
  #accountsStore = inject(AccountsStore);
  #store = inject(TransactionsStore);

  accounts = this.#accountsStore.accounts;
  entity = this.#accountsStore.selectedAccount;

  totalCount = this.#store.totalCount;
  pageIndex = this.#store.pageIndex;
  pageSize = this.#store.pageSize;
  startDate = this.#store.range.start;
  endDate = this.#store.range.end;
  transactions = this.#store.entities;
  transactionsError = this.#store.error;
  selectedTransaction = this.#store.selectedTransaction;

  addTransaction() {
    this.#dialogService
      .open<
        CreateTransactionDialogComponent,
        CreateTransactionDialogData,
        boolean
      >(CreateTransactionDialogComponent, {
        width: '500px',
        disableClose: true,
        data: { entity: this.entity() },
      })
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.#store.load(this.#store.criteria()));
  }

  addReceipt() {
    this.#dialogService
      .open<CreateReceiptTransactionDialogComponent>(
        CreateReceiptTransactionDialogComponent,
        {
          width: '500px',
          disableClose: true,
        }
      )
      .afterClosed()
      .subscribe(() => this.#store.load(this.#store.criteria()));
  }

  refresh() {
    this.#store.load(this.#store.criteria());
  }

  setDateRange($event: { start: Date; end: Date }) {
    this.#store.setRange($event.start, $event.end);
  }

  onPage($event: PageEvent) {
    this.#store.setPage($event);
  }

  selectTransaction(transaction: TransactionDto) {
    this.#store.selectTransaction(transaction);
  }

  deselectTransaction() {
    this.#store.deselectTransaction();
  }
}
