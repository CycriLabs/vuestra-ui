import { FocusKeyManager } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  Component,
  effect,
  inject,
  Injector,
  input,
  output,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Button } from '@eam-js/components/button';
import { EmptyState } from '@eam-js/components/empty-state';
import { Icon } from '@eam-js/components/icon';
import { PageEvent, Paginator } from '@eam-js/components/paginator';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TransactionDto } from '@eam-js/finances/api';
import { TransactionListItem } from './transaction-list-item';
import { TransactionListSkeleton } from './transaction-list-skeleton';

/**
 * Transactions with roving focus: Tab enters the list once, arrow keys,
 * Home/End and typing move between rows, Enter/Space select a row.
 */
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
        @if (transactions().length) {
          <div
            class="flex flex-col gap-0.5"
            role="list"
            [attr.aria-label]="t('sec-transactions.list-label')"
            (keydown)="onKeydown($event)"
          >
            @for (transaction of transactions(); track transaction.id) {
              <transaction-list-item
                [selected]="transaction.id === selectedId()"
                [tabbable]="$index === activeIndex()"
                [transaction]="transaction"
                (focusin)="onFocus($index)"
                (selectTransaction)="onSelectTransaction($event)"
              />
            }
          </div>
        } @else {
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
        class="mt-2"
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
  host: {
    class: 'block',
  },
})
export class TransactionList {
  readonly transactions = input.required<TransactionDto[]>();
  readonly total = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly pageIndex = input.required<number>();
  readonly loading = input(false, { transform: booleanAttribute });
  readonly selectedId = input<string | null | undefined>();

  readonly addTransaction = output<void>();
  readonly selectTransaction = output<TransactionDto>();
  readonly page = output<PageEvent>();

  private readonly rows = viewChildren(TransactionListItem);
  private readonly keyManager = new FocusKeyManager(this.rows, inject(Injector))
    .withVerticalOrientation()
    .withHomeAndEnd()
    .withTypeAhead();

  /** The row that is in the tab order. */
  protected readonly activeIndex = signal(0);

  constructor() {
    this.keyManager.change
      .pipe(takeUntilDestroyed())
      .subscribe(index => this.activeIndex.set(index));
    // a new page starts at its first row
    effect(() => {
      this.transactions();
      untracked(() => {
        this.keyManager.updateActiveItem(-1);
        this.activeIndex.set(0);
      });
    });
  }

  /** Moves focus to the first row, e.g. when leaving a search field. */
  focus() {
    this.keyManager.setFirstItemActive();
  }

  protected onKeydown(event: KeyboardEvent) {
    this.keyManager.onKeydown(event);
  }

  protected onFocus(index: number) {
    this.keyManager.updateActiveItem(index);
    this.activeIndex.set(index);
  }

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
