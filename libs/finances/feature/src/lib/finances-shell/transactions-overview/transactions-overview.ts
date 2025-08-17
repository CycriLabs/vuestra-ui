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
import { TransactionStats } from './transaction-stats';
import { TransactionsFilterBar } from './transactions-filter-bar';
import { TransactionsStore } from './transactions.store';

@Component({
  imports: [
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
    TransactionStats,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button mat-icon-button disabled>
          <mat-icon>more_horiz</mat-icon>
        </button>
        <button mat-stroked-button disabled>
          <mat-icon>add</mat-icon> {{ t('sec-transactions.import') }}
        </button>
        <button mat-flat-button (click)="addTransaction()">
          <mat-icon>add</mat-icon> {{ t('sec-transactions.add-transaction') }}
        </button>
        <button mat-flat-button (click)="addReceipt()">
          <mat-icon>add</mat-icon> {{ t('sec-transactions.add-receipt') }}
        </button>
        <button mat-mini-fab (click)="refresh()">
          <mat-icon>refresh</mat-icon>
        </button>
      </eamx-heading-actions-portal>

      <transaction-stats
        [debit]="3000.0"
        [credit]="2430.0"
        [totalCount]="totalCount()"
      />

      <mat-card appearance="outlined">
        <mat-card-content class="d-flex flex-column">
          @if (transactionsError()) {
            <eamx-notification type="error">
              {{ transactionsError() }}
            </eamx-notification>
          } @else {
            <transactions-filter-bar />

            <transaction-list
              [transactions]="transactions()"
              [total]="totalCount()"
              [pageIndex]="pageIndex()"
              [pageSize]="pageSize()"
              [loading]="transactionsLoading()"
              (page)="onPage($event)"
              (selectTransaction)="selectTransaction($event)"
            />
          }
        </mat-card-content>
      </mat-card>

      @defer (when selectedTransaction(); prefetch on idle) {
        <eamx-side-panel position="right" [opened]="selectedTransaction()">
          <!-- TODO:
          this is a workaround; removing the @if causes an error on
          close because the null value of the transaction is propagated to the
          transaction-details component faster than the side-panel is closed
          -->
          @if (selectedTransaction()) {
            <transaction-details
              class="d-block"
              [accounts]="accounts()"
              [transaction]="selectedTransaction()!"
              (closePanel)="deselectTransaction()"
            />
          }
        </eamx-side-panel>
      }
    </ng-container>
  `,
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
