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
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { SidePanelComponent } from '@eam-js/components/side-panel';
import { TransactionDto } from '@eam-js/finances/api';
import {
  DateRangeFilterComponent,
  TransactionListComponent,
} from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../accounts.store';
import { CreateReceiptTransactionDialogComponent } from '../create-receipt-transaction-dialog/create-receipt-transaction-dialog.component';
import {
  CreateTransactionDialogComponent,
  CreateTransactionDialogData,
} from '../create-transaction-dialog/create-transaction-dialog.component';
import { TransactionDetailsComponent } from '../transaction-details/transaction-details.component';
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
    SidePanelComponent,
    NotificationComponent,
    TransactionDetailsComponent,
    TransactionListComponent,
    HeadingActionsPortalComponent,
    DateRangeFilterComponent,
  ],
  selector: 'transactions-overview',
  templateUrl: './transactions-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TransactionsStore],
})
export class TransactionsOverviewComponent {
  private readonly dialogService = inject(MatDialog);
  private readonly accountsStore = inject(AccountsStore);
  private readonly store = inject(TransactionsStore);

  protected readonly accounts = this.accountsStore.entities;
  protected readonly entity = this.accountsStore.selectedEntity;

  protected readonly totalCount = this.store.totalCount;
  protected readonly pageIndex = this.store.pageIndex;
  protected readonly pageSize = this.store.pageSize;
  protected readonly startDate = this.store.range.start;
  protected readonly endDate = this.store.range.end;
  protected readonly transactions = this.store.entities;
  protected readonly transactionsError = this.store.error;
  protected readonly selectedTransaction = this.store.selectedTransaction;

  addTransaction() {
    this.dialogService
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
      .subscribe(() => this.store.load(this.store.criteria()));
  }

  addReceipt() {
    this.dialogService
      .open<CreateReceiptTransactionDialogComponent>(
        CreateReceiptTransactionDialogComponent,
        {
          width: '500px',
          disableClose: true,
        }
      )
      .afterClosed()
      .subscribe(() => this.store.load(this.store.criteria()));
  }

  refresh() {
    this.store.load(this.store.criteria());
  }

  setDateRange($event: { start: Date; end: Date }) {
    this.store.setRange($event.start, $event.end);
  }

  onPage($event: PageEvent) {
    this.store.setPage($event);
  }

  selectTransaction(transaction: TransactionDto) {
    this.store.selectTransaction(transaction);
  }

  deselectTransaction() {
    this.store.deselectTransaction();
  }
}
