import { booleanAttribute, Component, input } from '@angular/core';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Stat, Stats } from '@vuestra/components/stat';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';
import { TransactionTotalsDto } from '@vuestra/finances/api';

@Component({
  selector: 'transaction-stats',
  imports: [
    SkeletonComponent,
    Stat,
    Stats,
    TranslocoCurrencyPipe,
    TranslocoDirective,
  ],
  template: `
    <vx-stats
      *transloco="let t; prefix: 'finances.sec-transaction-stats'"
      class="w-full"
      direction="horizontal"
    >
      @if (totalCount() === null && countLoading()) {
        <vx-skeleton height="80px" width="100%" />
      } @else {
        <vx-stat [title]="t('count')" [value]="totalCount() ?? '–'" />
      }
      @let currentTotals = totals();
      @if (!currentTotals && totalsLoading()) {
        <vx-skeleton height="80px" width="100%" />
        <vx-skeleton height="80px" width="100%" />
      } @else {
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
      }
    </vx-stats>
  `,
})
export class TransactionStats {
  /** `null` while the number loads or if it could not be loaded. */
  readonly totalCount = input.required<number | null>();
  readonly countLoading = input(false, { transform: booleanAttribute });
  /** `null` while the totals load or if they could not be calculated. */
  readonly totals = input.required<TransactionTotalsDto | null>();
  readonly totalsLoading = input(false, { transform: booleanAttribute });
}
