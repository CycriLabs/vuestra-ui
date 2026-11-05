import { Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PortfolioDto } from '@vuestra/finances/api';
import {
  TranslocoCurrencyPipe,
  TranslocoPercentPipe,
} from '@vuestra/core/l10n';

/** Key figures of a portfolio: value, cash and the gains. */
@Component({
  selector: 'portfolio-summary',
  imports: [TranslocoCurrencyPipe, TranslocoPercentPipe, TranslocoDirective],
  template: `
    <dl
      *transloco="let t; prefix: 'finances.sec-investments'"
      class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
    >
      <div class="flex flex-col">
        <dt class="text-muted-foreground text-xs">{{ t('total-value') }}</dt>
        <dd class="text-xl font-semibold tabular-nums">
          {{
            portfolio().totalValue
              | translocoCurrency: 'symbol' : {} : portfolio().currency
          }}
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="text-muted-foreground text-xs">{{ t('holdings-value') }}</dt>
        <dd class="text-lg tabular-nums">
          {{
            portfolio().holdingsValue
              | translocoCurrency: 'symbol' : {} : portfolio().currency
          }}
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="text-muted-foreground text-xs">{{ t('cash-balance') }}</dt>
        <dd class="text-lg tabular-nums">
          {{
            portfolio().cashBalance
              | translocoCurrency: 'symbol' : {} : portfolio().currency
          }}
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="text-muted-foreground text-xs">
          {{ t('unrealized-gain') }}
        </dt>
        <dd
          class="text-lg tabular-nums"
          [class.text-destructive]="portfolio().unrealizedGain < 0"
          [class.text-success]="portfolio().unrealizedGain > 0"
        >
          {{
            portfolio().unrealizedGain
              | translocoCurrency: 'symbol' : {} : portfolio().currency
          }}
          @if (unrealizedPercent() !== null) {
            <span class="text-xs">
              ({{
                unrealizedPercent()
                  | translocoPercent
                    : { minimumFractionDigits: 1, maximumFractionDigits: 1 }
              }})
            </span>
          }
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="text-muted-foreground text-xs">{{ t('realized-gain') }}</dt>
        <dd
          class="text-lg tabular-nums"
          [class.text-destructive]="portfolio().realizedGain < 0"
          [class.text-success]="portfolio().realizedGain > 0"
        >
          {{
            portfolio().realizedGain
              | translocoCurrency: 'symbol' : {} : portfolio().currency
          }}
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="text-muted-foreground text-xs">
          {{ t('dividend-income') }}
        </dt>
        <dd class="text-lg tabular-nums">
          {{
            portfolio().dividendIncome
              | translocoCurrency: 'symbol' : {} : portfolio().currency
          }}
        </dd>
      </div>
    </dl>
  `,
})
export class PortfolioSummary {
  readonly portfolio = input.required<PortfolioDto>();

  protected readonly unrealizedPercent = computed(() => {
    const { costBasis, unrealizedGain } = this.portfolio();
    return costBasis ? unrealizedGain / costBasis : null;
  });
}
