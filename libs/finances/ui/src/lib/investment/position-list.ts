import { booleanAttribute, Component, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PositionDto, TradeType } from '@vuestra/finances/api';
import {
  TranslocoCurrencyPipe,
  TranslocoDecimalPipe,
  TranslocoPercentPipe,
} from '@vuestra/core/l10n';
import { SecurityAvatar } from '../security-avatar';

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
    SecurityAvatar,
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
        class="text-muted-foreground grid grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] gap-3 border-b pb-2 text-xs"
        role="row"
      >
        <span role="columnheader">{{ t('security') }}</span>
        <span class="text-right" role="columnheader">{{ t('quantity') }}</span>
        <span class="text-right" role="columnheader">{{ t('price') }}</span>
        <span class="text-right" role="columnheader">
          {{ t('market-value') }}
        </span>
        <span class="text-right" role="columnheader">{{ t('gain') }}</span>
        <span class="w-16" role="columnheader"></span>
      </div>

      @for (position of positions(); track position.securityId) {
        <div
          class="grid grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] items-center gap-3 border-b py-2.5 last:border-b-0"
          role="row"
        >
          <span class="flex min-w-0 items-center gap-2" role="cell">
            <security-avatar
              [hasIcon]="position.hasIcon"
              [name]="position.name"
              [securityId]="position.securityId"
              [ticker]="position.ticker"
            />
            <span class="flex min-w-0 flex-col">
              <span class="truncate text-sm font-medium">
                {{ position.ticker }}
              </span>
              <span class="text-muted-foreground truncate text-xs">
                {{ position.name }}
              </span>
            </span>
          </span>
          <span class="text-right text-sm tabular-nums" role="cell">
            {{ position.qty | translocoDecimal: { maximumFractionDigits: 6 } }}
          </span>
          <span class="flex flex-col items-end" role="cell">
            <span class="text-sm tabular-nums">
              {{
                position.price
                  | translocoCurrency: 'symbol' : {} : position.priceCurrency
              }}
            </span>
            <span class="text-muted-foreground text-xs tabular-nums">
              Ø
              {{
                position.averageCost
                  | translocoCurrency: 'symbol' : {} : currency()
              }}
            </span>
          </span>
          <span class="flex flex-col items-end" role="cell">
            <span class="text-sm font-medium tabular-nums">
              {{
                position.marketValue
                  | translocoCurrency: 'symbol' : {} : currency()
              }}
            </span>
            @if (position.allocation !== null) {
              <span class="text-muted-foreground text-xs tabular-nums">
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
            [class.text-destructive]="position.unrealizedGain < 0"
            [class.text-success]="position.unrealizedGain > 0"
          >
            <span class="text-sm">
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
          <span class="flex items-center" role="cell">
            @let watched = watchedIds().has(position.securityId);
            <button
              size="icon-s"
              variant="none"
              vx-button
              [attr.aria-label]="
                t(watched ? 'unwatch' : 'watch', { ticker: position.ticker })
              "
              [attr.aria-pressed]="watched"
              (click)="toggleWatch.emit(position)"
            >
              <vx-icon [class.text-primary]="watched">star</vx-icon>
            </button>
            <button
              size="icon-s"
              variant="none"
              vx-button
              [attr.aria-label]="
                t('position-actions', { ticker: position.ticker })
              "
              [vxMenuTrigger]="positionMenu"
            >
              <vx-icon>more_horiz</vx-icon>
            </button>
            <vx-menu #positionMenu="ngMenu">
              <ng-template ngMenuContent>
                @if (!readonly()) {
                  <button
                    value="buy"
                    vxMenuItem
                    (click)="trade.emit({ position, type: 'BUY' })"
                  >
                    <vx-icon>add_shopping_cart</vx-icon>
                    <span>{{ t('types.BUY') }}</span>
                  </button>
                  <button
                    value="sell"
                    vxMenuItem
                    (click)="trade.emit({ position, type: 'SELL' })"
                  >
                    <vx-icon>sell</vx-icon>
                    <span>{{ t('types.SELL') }}</span>
                  </button>
                  <button
                    value="dividend"
                    vxMenuItem
                    (click)="trade.emit({ position, type: 'DIVIDEND' })"
                  >
                    <vx-icon>payments</vx-icon>
                    <span>{{ t('types.DIVIDEND') }}</span>
                  </button>
                }
                <button
                  value="price"
                  vxMenuItem
                  (click)="updatePrice.emit(position)"
                >
                  <vx-icon>price_change</vx-icon>
                  <span>{{ t('update-price') }}</span>
                </button>
                <button
                  value="fundamentals"
                  vxMenuItem
                  (click)="showFundamentals.emit(position)"
                >
                  <vx-icon>query_stats</vx-icon>
                  <span>{{ t('fundamentals') }}</span>
                </button>
              </ng-template>
            </vx-menu>
          </span>
        </div>
      } @empty {
        <span class="text-muted-foreground py-4 text-center text-xs">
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
  /** Ids of the securities on the watchlist. */
  readonly watchedIds = input<ReadonlySet<string>>(new Set());

  /** Without the actions to add trades. */
  readonly readonly = input(false, { transform: booleanAttribute });

  readonly trade = output<PositionTradeEvent>();
  readonly updatePrice = output<PositionDto>();
  readonly showFundamentals = output<PositionDto>();
  readonly toggleWatch = output<PositionDto>();
}
