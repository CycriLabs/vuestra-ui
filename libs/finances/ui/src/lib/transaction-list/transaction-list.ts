import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import { EmptyState } from '@eam-js/components/empty-state';
import { Icon } from '@eam-js/components/icon';
import { PageEvent, Paginator } from '@eam-js/components/paginator';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TransactionDto } from '@eam-js/finances/api';
import { TransactionListItem } from './transaction-list-item';
import { TransactionListSkeleton } from './transaction-list-skeleton';

@Component({
  selector: 'transaction-list',
  imports: [
    TranslocoDirective,
    Button,
    EmptyState,
    Icon,
    Paginator,
    TransactionListItem,
    TransactionListSkeleton,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      @if (loading()) {
        <transaction-list-skeleton />
      } @else {
        @for (transaction of transactions(); track transaction.id) {
          <transaction-list-item
            [transaction]="transaction"
            (selectTransaction)="onSelectTransaction($event)"
          />
        } @empty {
          <eamx-empty-state
            icon="wallet"
            [text]="t('sec-transactions.no-transactions-description')"
            [title]="t('sec-transactions.no-transactions')"
          >
            <div class="flex gap-2" slot="actions">
              <button eamx-button (click)="onAddTransaction()">
                <eamx-icon>add</eamx-icon>
                {{ t('sec-transactions.add-transaction') }}
              </button>
            </div>
          </eamx-empty-state>
        }
      }

      <eamx-paginator
        align="end"
        [currentPage]="pageIndex()"
        [pageSize]="pageSize()"
        [showFirstLastButtons]="true"
        [showPageInfo]="true"
        [showPageNumbers]="true"
        [showPageSizeSelector]="true"
        [totalItems]="total()"
        (page)="onPage($event)"
      />
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionList {
  readonly transactions = input.required<TransactionDto[]>();
  readonly total = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly pageIndex = input.required<number>();
  readonly loading = input(false, { transform: booleanAttribute });

  readonly addTransaction = output<void>();
  readonly selectTransaction = output<TransactionDto>();
  readonly page = output<PageEvent>();

  onAddTransaction() {
    this.addTransaction.emit();
  }

  onSelectTransaction(transaction: TransactionDto) {
    this.selectTransaction.emit(transaction);
  }

  onPage($event: PageEvent) {
    this.page.emit($event);
  }
}
