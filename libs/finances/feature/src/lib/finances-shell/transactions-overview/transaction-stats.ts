import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Stat, Stats } from '@eam-js/components/stat';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'transaction-stats',
  imports: [CurrencyPipe, Stats, Stat, TranslocoDirective],
  template: `
    <eamx-stats
      *transloco="let t; prefix: 'finances.sec-transaction-stats'"
      class="w-full"
      direction="horizontal"
    >
      <eamx-stat [title]="t('count')" [value]="totalCount()" />
      <eamx-stat [title]="t('debit')" [value]="debit() | currency: '€'" />
      <eamx-stat [title]="t('credit')" [value]="credit() | currency: '€'" />
    </eamx-stats>
  `,
})
export class TransactionStats {
  readonly debit = input.required<number>();
  readonly credit = input.required<number>();
  readonly totalCount = input.required<number>();
}
