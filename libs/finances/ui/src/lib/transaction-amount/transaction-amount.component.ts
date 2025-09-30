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
  selector: 'transaction-amount',
  imports: [CurrencyPipe, MatIcon],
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
  readonly transaction = input.required<TransactionDto>();
  readonly currency = input<string>('€');

  protected readonly trendClass = computed(() =>
    this.transaction().amount > 0 ? 'mat-text-positive' : 'mat-text-negative'
  );
  protected readonly trendIcon = computed(() =>
    this.transaction().amount > 0 ? 'arrow_upwards' : 'arrow_downwards'
  );
}
