import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { Badge } from '@eam-js/components/badge';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { TradeDto, TradeType } from '@eam-js/finances/api';

const TYPE_ICONS: Record<TradeType, string> = {
  BUY: 'add_shopping_cart',
  SELL: 'sell',
  DIVIDEND: 'payments',
};

/** Trades of an investment account, newest first. */
@Component({
  selector: 'trade-list',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    Badge,
    Button,
    Icon,
    TranslocoDirective,
  ],
  template: `
    <ul *transloco="let t; prefix: 'finances.sec-investments'" class="divide-y">
      @for (entry of entries(); track entry.trade.id) {
        <li class="flex items-center gap-3 py-2.5">
          <eamx-icon class="text-on-muted">{{ entry.icon }}</eamx-icon>

          <div class="flex min-w-0 grow flex-col">
            <span class="eamx-text-sm flex items-center gap-2">
              <span class="font-medium">{{ entry.trade.ticker }}</span>
              <eamx-badge [label]="t('types.' + entry.trade.type)" />
            </span>
            <span class="eamx-text-muted-xs truncate">
              {{ entry.trade.date | date: 'mediumDate' }} ·
              @if (entry.trade.type === 'DIVIDEND') {
                {{
                  t('dividend-line', {
                    qty: entry.trade.qty | number: '1.0-6',
                    price: entry.trade.price | number: '1.2-6',
                  })
                }}
              } @else {
                {{ entry.trade.qty | number: '1.0-6' }} ×
                {{ entry.trade.price | number: '1.2-6' }}
              }
              @if (entry.trade.fee) {
                · {{ t('fee') }}
                {{ entry.trade.fee | currency: entry.trade.currency }}
              }
              @if (entry.trade.notes) {
                · {{ entry.trade.notes }}
              }
            </span>
          </div>

          <span
            class="eamx-text-sm shrink-0 font-medium tabular-nums"
            [class.text-error]="entry.trade.amount < 0"
            [class.text-success]="entry.trade.amount > 0"
          >
            {{ entry.trade.amount | currency: entry.trade.currency }}
          </span>

          <button
            eamx-button
            size="icon-s"
            variant="none"
            [attr.aria-label]="t('delete-trade')"
            (click)="delete.emit(entry.trade)"
          >
            <eamx-icon>delete</eamx-icon>
          </button>
        </li>
      } @empty {
        <li class="eamx-text-muted-xs py-4 text-center">
          {{ t('no-trades') }}
        </li>
      }
    </ul>
  `,
})
export class TradeList {
  readonly trades = input.required<TradeDto[]>();

  readonly delete = output<TradeDto>();

  protected readonly entries = computed(() =>
    [...this.trades()]
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.created.localeCompare(a.created)
      )
      .map(trade => ({ trade, icon: TYPE_ICONS[trade.type] }))
  );
}
