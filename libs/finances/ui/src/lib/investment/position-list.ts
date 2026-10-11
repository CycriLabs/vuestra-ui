import { Component, input, output } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PositionDto, TradeType } from '@eam-js/finances/api';
import {
  TranslocoCurrencyPipe,
  TranslocoDecimalPipe,
  TranslocoPercentPipe,
} from '@eam-js/core/l10n';

export interface PositionTradeEvent {
  position: PositionDto;
  type: TradeType;
}

/**
 * Open positions of a portfolio with quantity, price, market value, gain and
 * allocation.
 */
@Component({
  selector: 'position-list',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDecimalPipe,
    TranslocoPercentPipe,
    Button,
    Icon,
    MenuImports,
    TranslocoDirective,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-investments'"
      class="flex flex-col"
      role="table"
      [attr.aria-label]="t('positions')"
    >
      <div
        class="eamx-text-muted-xs grid grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] gap-3 border-b pb-2"
        role="row"
      >
        <span role="columnheader">{{ t('security') }}</span>
        <span class="text-right" role="columnheader">{{ t('quantity') }}</span>
        <span class="text-right" role="columnheader">{{ t('price') }}</span>
        <span class="text-right" role="columnheader">
          {{ t('market-value') }}
        </span>
        <span class="text-right" role="columnheader">{{ t('gain') }}</span>
        <span class="w-9" role="columnheader"></span>
      </div>

      @for (position of positions(); track position.securityId) {
        <div
          class="grid grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] items-center gap-3 border-b py-2.5 last:border-b-0"
          role="row"
        >
          <span class="flex min-w-0 flex-col" role="cell">
            <span class="eamx-text-sm truncate font-medium">
              {{ position.ticker }}
            </span>
            <span class="eamx-text-muted-xs truncate">
              {{ position.name }}
            </span>
          </span>
          <span class="eamx-text-sm text-right tabular-nums" role="cell">
            {{ position.qty | translocoDecimal: { maximumFractionDigits: 6 } }}
          </span>
          <span class="flex flex-col items-end" role="cell">
            <span class="eamx-text-sm tabular-nums">
              {{
                position.price
                  | translocoCurrency: 'symbol' : {} : position.priceCurrency
              }}
            </span>
            <span class="eamx-text-muted-xs tabular-nums">
              Ø
              {{
                position.averageCost
                  | translocoCurrency: 'symbol' : {} : currency()
              }}
            </span>
          </span>
          <span class="flex flex-col items-end" role="cell">
            <span class="eamx-text-sm font-medium tabular-nums">
              {{
                position.marketValue
                  | translocoCurrency: 'symbol' : {} : currency()
              }}
            </span>
            @if (position.allocation !== null) {
              <span class="eamx-text-muted-xs tabular-nums">
                {{
                  position.allocation
                    | translocoPercent: { maximumFractionDigits: 1 }
                }}
              </span>
            }
          </span>
          <span
            class="flex flex-col items-end tabular-nums"
            role="cell"
            [class.text-error]="position.unrealizedGain < 0"
            [class.text-success]="position.unrealizedGain > 0"
          >
            <span class="eamx-text-sm">
              {{
                position.unrealizedGain
                  | translocoCurrency: 'symbol' : {} : currency()
              }}
            </span>
            @if (position.unrealizedGainPercent !== null) {
              <span class="text-xs">
                {{
                  position.unrealizedGainPercent
                    | translocoPercent
                      : { minimumFractionDigits: 1, maximumFractionDigits: 1 }
                }}
              </span>
            }
          </span>
          <span role="cell">
            <button
              eamx-button
              size="icon-s"
              variant="none"
              [attr.aria-label]="
                t('position-actions', { ticker: position.ticker })
              "
              [eamxMenuTrigger]="positionMenu"
            >
              <eamx-icon>more_horiz</eamx-icon>
            </button>
            <eamx-menu #positionMenu="ngMenu">
              <ng-template ngMenuContent>
                <button
                  eamxMenuItem
                  value="buy"
                  (click)="trade.emit({ position, type: 'BUY' })"
                >
                  <eamx-icon>add_shopping_cart</eamx-icon>
                  <span>{{ t('types.BUY') }}</span>
                </button>
                <button
                  eamxMenuItem
                  value="sell"
                  (click)="trade.emit({ position, type: 'SELL' })"
                >
                  <eamx-icon>sell</eamx-icon>
                  <span>{{ t('types.SELL') }}</span>
                </button>
                <button
                  eamxMenuItem
                  value="dividend"
                  (click)="trade.emit({ position, type: 'DIVIDEND' })"
                >
                  <eamx-icon>payments</eamx-icon>
                  <span>{{ t('types.DIVIDEND') }}</span>
                </button>
                <button
                  eamxMenuItem
                  value="price"
                  (click)="updatePrice.emit(position)"
                >
                  <eamx-icon>price_change</eamx-icon>
                  <span>{{ t('update-price') }}</span>
                </button>
              </ng-template>
            </eamx-menu>
          </span>
        </div>
      } @empty {
        <span class="eamx-text-muted-xs py-4 text-center">
          {{ t('no-positions') }}
        </span>
      }
    </div>
  `,
})
export class PositionList {
  readonly positions = input.required<PositionDto[]>();
  /** Currency of the account, i.e. of values and gains. */
  readonly currency = input.required<string>();

  readonly trade = output<PositionTradeEvent>();
  readonly updatePrice = output<PositionDto>();
}
