import { Component, input } from '@angular/core';
import { Stat, Stats } from '@eam-js/components/stat';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';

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
      <vx-stat
        [title]="t('debit')"
        [value]="debit() | translocoCurrency: 'symbol' : {} : 'EUR'"
      />
      <vx-stat
        [title]="t('credit')"
        [value]="credit() | translocoCurrency: 'symbol' : {} : 'EUR'"
      />
    </vx-stats>
  `,
})
export class TransactionStats {
  readonly debit = input.required<number>();
  readonly credit = input.required<number>();
  readonly totalCount = input.required<number>();
}
