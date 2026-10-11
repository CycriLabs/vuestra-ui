import { FocusableOption } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Avatar } from '@eam-js/components/avatar';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { Tag } from '@eam-js/components/tag';
import { TransactionDto } from '@eam-js/finances/api';
import { TransactionAmountComponent } from '../transaction-amount/transaction-amount.component';
import { TransactionCategory } from '../transaction-category/transaction-category';
import { TransactionStatusPipe } from '../transaction-status/transaction-status.pipe';

/**
 * A transaction in a list. The row is a button, so it can be reached with
 * the keyboard and activated with Enter or Space.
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
    <button
      #row
      class="hover:bg-muted focus-visible:bg-muted focus-visible:outline-ring aria-[current=true]:bg-muted grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-lg px-3 py-2 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 md:grid-cols-[minmax(0,1fr)_14rem_9rem]"
      type="button"
      [attr.aria-current]="selected() || null"
      [tabIndex]="tabbable() ? 0 : -1"
      (click)="onSelectTransaction()"
    >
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
    </button>
  `,
  host: {
    class: 'block',
    role: 'listitem',
  },
})
export class TransactionListItem implements FocusableOption {
  readonly transaction = input.required<TransactionDto>();
  readonly selected = input(false, { transform: booleanAttribute });
  /** Set by the list, only one row is in the tab order at a time. */
  readonly tabbable = input(true);

  readonly selectTransaction = output<TransactionDto>();

  private readonly row =
    viewChild.required<ElementRef<HTMLButtonElement>>('row');

  focus() {
    this.row().nativeElement.focus();
    this.row().nativeElement.scrollIntoView({ block: 'nearest' });
  }

  getLabel() {
    return this.transaction().description ?? '';
  }

  onSelectTransaction() {
    this.selectTransaction.emit(this.transaction());
  }
}
