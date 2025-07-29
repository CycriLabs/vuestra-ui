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
import { TranslocoDirective } from '@eam-js/core/i18n';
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
    TranslocoDirective,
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
  protected readonly startDate = this.store.startDate;
  protected readonly endDate = this.store.endDate;
  protected readonly transactions = this.store.entities;
  protected readonly transactionsError = this.store.error;
  protected readonly selectedTransaction = this.store.selectedEntity;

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
      .subscribe(() => this.store.reload());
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
      .subscribe(() => this.store.reload());
  }

  refresh() {
    this.store.reload();
  }

  setDateRange($event: { start: Date; end: Date }) {
    this.store.setDateRange($event.start, $event.end);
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
