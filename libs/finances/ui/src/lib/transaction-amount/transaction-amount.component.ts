import { Component, computed, input } from '@angular/core';
import { TransactionDto } from '@vuestra/finances/api';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';
import { NumberFormatOptions } from '@jsverse/transloco-locale';

@Component({
  selector: 'transaction-amount',
  imports: [TranslocoCurrencyPipe],
  template: `{{
    transaction().amount
      | translocoCurrency: 'symbol' : formatOptions : currency()
  }}`,
  host: {
    class: 'font-medium tabular-nums',
    '[class.text-success]': 'isIncome()',
  },
})
export class TransactionAmountComponent {
  readonly transaction = input.required<TransactionDto>();
  readonly currency = input<string>('EUR');

  protected readonly formatOptions: NumberFormatOptions = {
    signDisplay: 'exceptZero',
  };
  protected readonly isIncome = computed(() => this.transaction().amount > 0);
}
