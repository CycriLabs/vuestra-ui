import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { TransactionDto } from '@eam-js/finances/api';
import { TransactionListItem } from './transaction-list-item';
import { TransactionListSkeleton } from './transaction-list-skeleton';

@Component({
  imports: [MatPaginatorModule, TransactionListItem, TransactionListSkeleton],
  selector: 'transaction-list',
  template: `
    @if (loading()) {
      <transaction-list-skeleton />
    } @else {
      @for (transaction of transactions(); track transaction.id) {
        <transaction-list-item
          [transaction]="transaction"
          (selectTransaction)="onSelectTransaction($event)"
        />
      }
    }

    <mat-paginator
      [length]="total()"
      [pageSize]="pageSize()"
      [pageIndex]="pageIndex()"
      [pageSizeOptions]="[5, 10, 25, 100]"
      (page)="onPage($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionList {
  readonly transactions = input.required<TransactionDto[]>();
  readonly total = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly pageIndex = input.required<number>();
  readonly loading = input(false, { transform: booleanAttribute });

  readonly selectTransaction = output<TransactionDto>();
  readonly page = output<PageEvent>();

  onSelectTransaction(transaction: TransactionDto) {
    this.selectTransaction.emit(transaction);
  }

  onPage($event: PageEvent) {
    this.page.emit($event);
  }
}
