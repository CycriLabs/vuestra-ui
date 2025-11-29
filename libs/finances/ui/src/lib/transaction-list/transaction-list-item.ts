import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { LabelComponent } from '@eam-js/components/label';
import { TransactionDto } from '@eam-js/finances/api';
import { TransactionAmountComponent } from '../transaction-amount/transaction-amount.component';
import { TransactionCategory } from '../transaction-category/transaction-category';
import { TransactionStatusPipe } from '../transaction-status/transaction-status.pipe';

@Component({
  selector: 'transaction-list-item',
  imports: [
    AvatarComponent,
    DateTimeDisplayComponent,
    LabelComponent,
    TransactionAmountComponent,
    TransactionCategory,
    TransactionStatusPipe,
  ],
  template: `
    <div class="grid grid-cols-12">
      <div
        class="col-span-6 cursor-pointer"
        role="presentation"
        (click)="onSelectTransaction()"
      >
        <div class="flex items-center gap-3">
          <eamx-avatar
            shape="circle"
            [color]="transaction().category?.color || undefined"
            [label]="transaction().description"
            [shortLabel]="true"
          />
          <div>
            {{ transaction().description }}
            <br />
            <eamx-date-time
              class="text-small text-muted"
              [date]="transaction().issueDate"
            />
          </div>

          @if (transaction().status === 'DRAFT') {
            <eamx-label
              [color]="transaction().status | transactionStatus: true"
              [label]="transaction().status | transactionStatus"
            />
          }
        </div>
      </div>

      <div class="col-span-2">
        <transaction-category [category]="transaction().category" />
      </div>

      <div class="col-span-2"></div>

      <div class="col-span-2 text-end">
        <transaction-amount [transaction]="transaction()" />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionListItem {
  readonly transaction = input.required<TransactionDto>();

  readonly selectTransaction = output<TransactionDto>();

  onSelectTransaction() {
    this.selectTransaction.emit(this.transaction());
  }
}
