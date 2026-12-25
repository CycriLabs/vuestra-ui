import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TradeDto } from '@vuestra/finances/api';
import {
  TranslocoCurrencyPipe,
  TranslocoDatePipe,
  TranslocoDecimalPipe,
} from '@vuestra/core/l10n';
import { SecurityAvatar } from '../security-avatar';

/** Trades of an investment account, newest first. */
@Component({
  selector: 'trade-list',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    TranslocoDecimalPipe,
    Tag,
    Button,
    Icon,
    SecurityAvatar,
    TranslocoDirective,
  ],
  template: `
    <ul *transloco="let t; prefix: 'finances.sec-investments'" class="divide-y">
      @for (trade of sortedTrades(); track trade.id) {
        <li class="flex items-center gap-3 py-2.5">
          <security-avatar
            [hasIcon]="trade.hasIcon"
            [securityId]="trade.securityId"
            [ticker]="trade.ticker"
          />

          <div class="flex min-w-0 grow flex-col">
            <span class="flex items-center gap-2 text-sm">
              <span class="font-medium">{{ trade.ticker }}</span>
              <vx-tag>{{ t('types.' + trade.type) }}</vx-tag>
            </span>
            <span class="text-muted-foreground truncate text-xs">
              {{ trade.date | translocoDate: { dateStyle: 'medium' } }} ·
              @if (trade.type === 'DIVIDEND') {
                {{
                  t('dividend-line', {
                    qty:
                      trade.qty
                      | translocoDecimal: { maximumFractionDigits: 6 },
                    price:
                      trade.price
                      | translocoDecimal
                        : {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 6,
                          },
                  })
                }}
              } @else {
                {{ trade.qty | translocoDecimal: { maximumFractionDigits: 6 } }}
                ×
                {{
                  trade.price
                    | translocoDecimal
                      : { minimumFractionDigits: 2, maximumFractionDigits: 6 }
                }}
              }
              @if (trade.fee) {
                · {{ t('fee') }}
                {{
                  trade.fee | translocoCurrency: 'symbol' : {} : trade.currency
                }}
              }
              @if (trade.notes) {
                · {{ trade.notes }}
              }
            </span>
          </div>

          <span
            class="shrink-0 text-sm font-medium tabular-nums"
            [class.text-destructive]="trade.amount < 0"
            [class.text-success]="trade.amount > 0"
          >
            {{
              trade.amount | translocoCurrency: 'symbol' : {} : trade.currency
            }}
          </span>

          @if (!readonly()) {
            <button
              size="icon-s"
              variant="none"
              vx-button
              [attr.aria-label]="t('delete-trade')"
              (click)="delete.emit(trade)"
            >
              <vx-icon>delete</vx-icon>
            </button>
          }
        </li>
      } @empty {
        <li class="text-muted-foreground py-4 text-center text-xs">
          {{ t('no-trades') }}
        </li>
      }
    </ul>
  `,
})
export class TradeList {
  readonly trades = input.required<TradeDto[]>();

  /** Without the action to delete. */
  readonly readonly = input(false, { transform: booleanAttribute });

  readonly delete = output<TradeDto>();

  protected readonly sortedTrades = computed(() =>
    [...this.trades()].sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.created.localeCompare(a.created)
    )
  );
}
