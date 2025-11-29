import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Stat, Stats } from '@eam-js/components/stat';

@Component({
  selector: 'transaction-stats',
  imports: [CurrencyPipe, MatCardModule, Stats, Stat],
  template: `
    <eamx-stats class="w-full" direction="horizontal">
      <eamx-stat title="Transactions" [value]="totalCount()" />
      <eamx-stat title="Debit" [value]="debit() | currency: '€'" />
      <eamx-stat title="Credit" [value]="credit() | currency: '€'" />
    </eamx-stats>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionStats {
  readonly debit = input.required<number>();
  readonly credit = input.required<number>();
  readonly totalCount = input.required<number>();
}
