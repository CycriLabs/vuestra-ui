import { Component, computed, input } from '@angular/core';
import { Icon } from '@eam-js/components/icon';
import { TransactionDto } from '@eam-js/finances/api';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';

@Component({
  selector: 'transaction-amount',
  imports: [TranslocoCurrencyPipe, Icon],
  template: ` <span class="inline-flex items-center" [class]="trendClass()">
    <span>{{
      transaction().amount | translocoCurrency: 'symbol' : {} : currency()
    }}</span>
    <eamx-icon>{{ trendIcon() }}</eamx-icon>
  </span>`,
})
export class TransactionAmountComponent {
  readonly transaction = input.required<TransactionDto>();
  readonly currency = input<string>('EUR');

  protected readonly trendClass = computed(() =>
    this.transaction().amount > 0 ? 'text-success' : 'text-error'
  );
  protected readonly trendIcon = computed(() =>
    this.transaction().amount > 0 ? 'arrow_upwards' : 'arrow_downwards'
  );
}
