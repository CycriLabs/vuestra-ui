import { Component, input } from '@angular/core';
import { Stat, Stats } from '@eam-js/components/stat';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';
import { TransactionTotalsDto } from '@eam-js/finances/api';

@Component({
  selector: 'transaction-stats',
  imports: [TranslocoCurrencyPipe, Stats, Stat, TranslocoDirective],
  template: `
    <vx-stats
      *transloco="let t; prefix: 'finances.sec-transaction-stats'"
      class="w-full"
      direction="horizontal"
    >
      <vx-stat [title]="t('count')" [value]="totalCount()" />
      @let currentTotals = totals();
      <vx-stat
        [title]="t('debit')"
        [value]="
          currentTotals
            ? (currentTotals.debit
              | translocoCurrency: 'symbol' : {} : currentTotals.currency)
            : '–'
        "
      />
      <vx-stat
        [title]="t('credit')"
        [value]="
          currentTotals
            ? (currentTotals.credit
              | translocoCurrency: 'symbol' : {} : currentTotals.currency)
            : '–'
        "
      />
    </vx-stats>
  `,
})
export class TransactionStats {
  /** `null` while the totals load or if they could not be calculated. */
  readonly totals = input.required<TransactionTotalsDto | null>();
  readonly totalCount = input.required<number>();
}
