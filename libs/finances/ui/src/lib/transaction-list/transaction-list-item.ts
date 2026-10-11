import { _IdGenerator, Highlightable } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Avatar } from '@eam-js/components/avatar';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { Tag } from '@eam-js/components/tag';
import { TransactionDto } from '@eam-js/finances/api';
import { TransactionAmountComponent } from '../transaction-amount/transaction-amount.component';
import { TransactionCategory } from '../transaction-category/transaction-category';
import { TransactionStatusPipe } from '../transaction-status/transaction-status.pipe';

/**
 * A transaction in a list. Keyboard focus stays on the list (or a search
 * field), the active row is referenced via `aria-activedescendant`.
 */
@Component({
  selector: 'transaction-list-item',
  imports: [
    Avatar,
    DateTimeDisplayComponent,
    Tag,
    TransactionAmountComponent,
    TransactionCategory,
    TransactionStatusPipe,
  ],
  template: `
    <span class="flex min-w-0 items-center gap-3">
      <eamx-avatar
        aria-hidden="true"
        class="shrink-0"
        shape="circle"
        [color]="transaction().category?.color || undefined"
        [label]="transaction().description"
        [shortLabel]="true"
      />
      <span class="flex min-w-0 flex-col">
        <span class="flex min-w-0 items-center gap-2">
          <span class="truncate font-medium">{{
            transaction().description
          }}</span>
          @if (transaction().status === 'DRAFT') {
            <eamx-tag
              class="shrink-0"
              [color]="transaction().status | transactionStatus: true"
              >{{ transaction().status | transactionStatus }}</eamx-tag
            >
          }
        </span>
        <eamx-date-time
          class="eamx-text-muted-xs"
          [date]="transaction().issueDate"
        />
      </span>
    </span>

    <transaction-category
      class="hidden min-w-0 md:block"
      [category]="transaction().category"
    />

    <transaction-amount
      class="justify-self-end whitespace-nowrap"
      [transaction]="transaction()"
    />
  `,
  host: {
    class:
      'hover:bg-muted aria-selected:bg-primary-subtle grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-lg px-3 py-2 md:grid-cols-[minmax(0,1fr)_14rem_9rem]',
    role: 'option',
    '[id]': 'id',
    '[attr.aria-selected]': 'selected()',
    '[class.bg-muted]': 'highlighted()',
    '(click)': 'onSelectTransaction()',
  },
})
export class TransactionListItem implements Highlightable {
  readonly transaction = input.required<TransactionDto>();
  readonly selected = input(false, { transform: booleanAttribute });

  readonly selectTransaction = output<TransactionDto>();

  readonly id = inject(_IdGenerator).getId('transaction-list-item-');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly highlighted = signal(false);

  setActiveStyles() {
    this.highlighted.set(true);
  }

  setInactiveStyles() {
    this.highlighted.set(false);
  }

  getLabel() {
    return this.transaction().description ?? '';
  }

  scrollIntoView() {
    this.host.nativeElement.scrollIntoView({ block: 'nearest' });
  }

  onSelectTransaction() {
    this.selectTransaction.emit(this.transaction());
  }
}
