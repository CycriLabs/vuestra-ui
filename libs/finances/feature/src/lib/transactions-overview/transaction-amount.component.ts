import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TransactionDto } from '@eam-js/finances/api';

@Component({
  imports: [CurrencyPipe, MatIcon],
  selector: 'transaction-amount',
  template: ` <span
    class="d-inline-flex align-items-center"
    [class]="trendClass()"
  >
    <span>{{ transaction().amount | currency: currency() }}</span>
    <mat-icon>{{ trendIcon() }}</mat-icon>
  </span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionAmountComponent {
  transaction = input.required<TransactionDto>();
  currency = input<string>('€');

  trendClass = computed(() =>
    this.transaction().type === 'CREDIT'
      ? 'mat-text-positive'
      : 'mat-text-negative'
  );
  trendIcon = computed(() =>
    this.transaction().type === 'CREDIT' ? 'arrow_upwards' : 'arrow_downwards'
  );
}
