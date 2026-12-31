import { Component, computed, inject, input } from '@angular/core';
import { Stat, Stats } from '@vuestra/components/stat';
import { translateSignal, TranslocoDirective } from '@vuestra/core/i18n';
import {
  injectLocale,
  TranslocoCurrencyPipe,
  TranslocoLocaleService,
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
  readonly account = input.required<AccountDto>();
  readonly valuations = input.required<ValuationDto[]>();

  private readonly localeService = inject(TranslocoLocaleService);
  private readonly locale = injectLocale();
  private readonly kindLabels = translateSignal(
    KIND_ORDER.map(kind => `sec-valuations.kinds.${kind}`)
  );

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
    const change = this.localeService.localizeNumber(
      last.change,
      'currency',
      this.locale(),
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
    const labels = this.kindLabels();
    return KIND_ORDER.map((kind, index) => ({
      count: counts.get(kind),
      label: labels[index],
    }))
      .filter(({ count }) => count)
      .map(({ count, label }) => `${count} ${label}`)
      .join(' · ');
  });

  protected date(value: string) {
    return this.localeService.localizeDate(value, this.locale(), {
      dateStyle: 'medium',
    });
  }
}
