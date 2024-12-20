import { CurrencyPipe, UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { AvatarComponent } from '@eam-js/components/avatar';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { CreateReceiptTransactionDialogComponent } from '../create-receipt-transaction-dialog/create-receipt-transaction-dialog.component';
import { CreateTransactionDialogComponent } from '../create-transaction-dialog/create-transaction-dialog.component';
import { TransactionAmountComponent } from './transaction-amount.component';
import { TransactionsStore } from './transactions.store';

@Component({
  imports: [
    UpperCasePipe,
    CurrencyPipe,
    MatButton,
    MatIconButton,
    MatCard,
    MatCardContent,
    MatIcon,
    AvatarComponent,
    DateTimeDisplayComponent,
    TransactionAmountComponent,
  ],
  selector: 'transactions-overview',
  templateUrl: './transactions-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TransactionsStore],
})
export class TransactionsOverviewComponent {
  #dialogService = inject(MatDialog);
  #store = inject(TransactionsStore);

  totalCount = this.#store.totalCount;
  transactions = this.#store.entities;

  addTransaction() {
    this.#dialogService
      .open<CreateTransactionDialogComponent>(
        CreateTransactionDialogComponent,
        {
          width: '500px',
          disableClose: true,
        }
      )
      .afterClosed()
      .subscribe(() => this.#store.load());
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
      .subscribe(() => this.#store.load());
  }
}
