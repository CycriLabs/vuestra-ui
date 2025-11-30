import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { Icon } from '@eam-js/components/icon';
import { TransactionDto } from '@eam-js/finances/api';

@Component({
  selector: 'transaction-amount',
  imports: [CurrencyPipe, Icon],
  template: ` <span class="inline-flex items-center" [class]="trendClass()">
    <span>{{ transaction().amount | currency: currency() }}</span>
    <eamx-icon>{{ trendIcon() }}</eamx-icon>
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
