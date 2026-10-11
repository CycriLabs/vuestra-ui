import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Stat, Stats } from '@eam-js/components/stat';

@Component({
  selector: 'transaction-stats',
  imports: [CurrencyPipe, Stats, Stat],
  template: `
    <vx-stats class="w-full" direction="horizontal">
      <vx-stat title="Transactions" [value]="totalCount()" />
      <vx-stat title="Debit" [value]="debit() | currency: '€'" />
      <vx-stat title="Credit" [value]="credit() | currency: '€'" />
    </vx-stats>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionStats {
  readonly debit = input.required<number>();
  readonly credit = input.required<number>();
  readonly totalCount = input.required<number>();
}
