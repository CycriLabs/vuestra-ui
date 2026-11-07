import { Component, computed, inject, input } from '@angular/core';
import { Stat, Stats } from '@vuestra/components/stat';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  TranslocoLocaleService,
  TranslocoCurrencyPipe,
} from '@vuestra/core/l10n';
import { AccountDto, ValuationDto, ValuationKind } from '@vuestra/finances/api';

const KIND_ORDER: ValuationKind[] = [
  'RECONCILIATION',
  'CURRENT_ANCHOR',
  'OPENING_ANCHOR',
];

/**
 * KPIs of an account from the data the page already has: the balance, the
 * last reconciliation, the opening balance and the number of valuations.
 */
@Component({
  selector: 'account-summary',
  imports: [Stats, Stat, TranslocoCurrencyPipe, TranslocoDirective],
  template: `
    <vx-stats *transloco="let t; prefix: 'finances.sec-account-summary'">
      <vx-stat
        [title]="t('balance')"
        [value]="
          account().balance
            | translocoCurrency: 'symbol' : {} : account().currency
        "
      />
      <vx-stat
        [description]="lastReconciliationDescription()"
        [title]="t('last-reconciliation')"
        [value]="
          lastReconciliation()
            ? (lastReconciliation()!.valuation.amount
              | translocoCurrency: 'symbol' : {} : account().currency)
            : '–'
        "
      />
      <vx-stat
        [description]="opening() ? date(opening()!.date) : ''"
        [title]="t('opening-balance')"
        [value]="
          opening()
            ? (opening()!.amount
              | translocoCurrency: 'symbol' : {} : account().currency)
            : '–'
        "
      />
      <vx-stat
        [description]="breakdown()"
        [title]="t('valuations')"
        [value]="valuations().length"
      />
    </vx-stats>
  `,
  host: { class: 'block' },
})
export class AccountSummary {
  private readonly transloco = inject(TranslocoService);
  private readonly locale = inject(TranslocoLocaleService);

  readonly account = input.required<AccountDto>();
  readonly valuations = input.required<ValuationDto[]>();

  private readonly sorted = computed(() =>
    [...this.valuations()].sort((a, b) => b.date.localeCompare(a.date))
  );

  protected readonly opening = computed(() =>
    this.sorted().find(v => v.kind === 'OPENING_ANCHOR')
  );

  /** The newest reconciliation and its change to the valuation before it. */
  protected readonly lastReconciliation = computed(() => {
    const sorted = this.sorted();
    const index = sorted.findIndex(v => v.kind === 'RECONCILIATION');
    if (index < 0) {
      return null;
    }
    const previous = sorted[index + 1];
    return {
      valuation: sorted[index],
      change: previous ? sorted[index].amount - previous.amount : 0,
    };
  });

  protected readonly lastReconciliationDescription = computed(() => {
    const last = this.lastReconciliation();
    if (!last) {
      return '';
    }
    const date = this.date(last.valuation.date);
    if (!last.change) {
      return date;
    }
    const change = this.locale.localizeNumber(
      last.change,
      'currency',
      undefined,
      {
        currency: this.account().currency,
        signDisplay: 'always',
      }
    );
    return `${date} · ${change}`;
  });

  /** Number of valuations per kind, e.g. "4 Reconciliation · 1 Opening balance". */
  protected readonly breakdown = computed(() => {
    const counts = new Map<ValuationKind, number>();
    for (const valuation of this.valuations()) {
      counts.set(valuation.kind, (counts.get(valuation.kind) ?? 0) + 1);
    }
    return KIND_ORDER.filter(kind => counts.has(kind))
      .map(
        kind =>
          `${counts.get(kind)} ${this.transloco.translate(
            'finances.sec-valuations.kinds.' + kind
          )}`
      )
      .join(' · ');
  });

  protected date(value: string) {
    return this.locale.localizeDate(value, undefined, { dateStyle: 'medium' });
  }
}
