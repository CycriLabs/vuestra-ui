import { _IdGenerator, ActiveDescendantKeyManager } from '@angular/cdk/a11y';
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
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import { Icon } from '@vuestra/components/icon';
import { PageEvent, Paginator } from '@vuestra/components/paginator';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CategoryDto, TransactionDto } from '@vuestra/finances/api';
import {
  TransactionCategoryChange,
  TransactionListItem,
} from './transaction-list-item';
import { TransactionListSkeleton } from './transaction-list-skeleton';

/**
 * Transactions as a listbox: Tab focuses the list, arrow keys, Home/End and
 * typing move the highlight, Enter/Space select the highlighted row.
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
            class="focus-visible:outline-ring flex flex-col gap-0.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2"
            role="listbox"
            tabindex="0"
            [attr.aria-activedescendant]="activeId()"
            [attr.aria-label]="t('sec-transactions.list-label')"
            [id]="listboxId"
            (blur)="onBlur()"
            (focus)="onFocus()"
            (keydown)="handleKeydown($event)"
          >
            @for (transaction of transactions(); track transaction.id) {
              <transaction-list-item
                [categories]="categoriesFor(transaction)"
                [selected]="transaction.id === selectedId()"
                [transaction]="transaction"
                [updating]="transaction.id === updatingId()"
                (changeCategory)="onChangeCategory($event)"
                (selectTransaction)="onSelectTransaction($event)"
              />
            }
          </div>
        } @else {
          <vx-empty-state
            icon="wallet"
            [text]="t('sec-transactions.no-transactions-description')"
            [title]="t('sec-transactions.no-transactions')"
          >
            @if (canAdd()) {
              <div class="flex gap-2" slot="actions">
                <button vx-button (click)="onAddTransaction()">
                  <vx-icon>add</vx-icon>
                  {{ t('sec-transactions.add-transaction') }}
                </button>
              </div>
            }
          </vx-empty-state>
        }
      }

      @if (paginated()) {
        <vx-paginator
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
      }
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
  /** Without pagination, e.g. for a preview of the latest transactions. */
  readonly paginated = input(true, { transform: booleanAttribute });
  readonly selectedId = input<string | null | undefined>();
  /** Categories to pick from; without them the categories are read-only. */
  readonly categories = input<CategoryDto[]>();
  /**
   * IDs of the accounts whose transactions can be changed; without them those
   * of all accounts.
   */
  readonly writableAccountIds = input<ReadonlySet<string>>();
  /** Whether to offer adding a transaction if there are none. */
  readonly canAdd = input(true, { transform: booleanAttribute });
  /** ID of the transaction whose change is being saved. */
  readonly updatingId = input<string | null | undefined>();

  readonly addTransaction = output<void>();
  readonly selectTransaction = output<TransactionDto>();
  readonly page = output<PageEvent>();
  readonly changeCategory = output<TransactionCategoryChange>();

  /** For `aria-controls` of a search field driving the list. */
  readonly listboxId = inject(_IdGenerator).getId('transaction-list-');

  private readonly rows = viewChildren(TransactionListItem);
  private readonly keyManager = new ActiveDescendantKeyManager(
    this.rows,
    inject(Injector)
  )
    .withVerticalOrientation()
    .withHomeAndEnd()
    .withTypeAhead();

  /** The highlighted row, for `aria-activedescendant`. */
  readonly activeId = signal<string | null>(null);

  constructor() {
    this.keyManager.change.pipe(takeUntilDestroyed()).subscribe(() => {
      const row = this.keyManager.activeItem;
      this.activeId.set(row ? row.id : null);
      row?.scrollIntoView();
    });
    // a new page starts without a highlighted row
    effect(() => {
      this.transactions();
      untracked(() => this.clearActive());
    });
  }

  /**
   * Arrow keys, Home/End and typing move the highlight, Enter/Space select
   * the highlighted row. Public so a search field can keep the focus while
   * driving the list.
   */
  handleKeydown(event: KeyboardEvent) {
    const row = this.keyManager.activeItem;
    if ((event.key === 'Enter' || event.key === ' ') && row) {
      event.preventDefault();
      row.onSelectTransaction();
    } else {
      this.keyManager.onKeydown(event);
    }
  }

  protected categoriesFor({ accountId }: TransactionDto) {
    return (this.writableAccountIds()?.has(accountId) ?? true)
      ? this.categories()
      : undefined;
  }

  protected onFocus() {
    if (!this.keyManager.activeItem) {
      this.keyManager.setFirstItemActive();
    }
  }

  protected onBlur() {
    this.clearActive();
  }

  private clearActive() {
    this.keyManager.setActiveItem(-1);
    this.activeId.set(null);
  }

  onAddTransaction() {
    this.addTransaction.emit();
  }

  onSelectTransaction(transaction: TransactionDto) {
    this.keyManager.setActiveItem(this.transactions().indexOf(transaction));
    this.selectTransaction.emit(transaction);
  }

  onChangeCategory($event: TransactionCategoryChange) {
    this.changeCategory.emit($event);
  }

  onPage($event: PageEvent) {
    this.page.emit($event);
  }
}
