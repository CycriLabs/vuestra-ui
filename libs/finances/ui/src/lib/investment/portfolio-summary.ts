import { CurrencyPipe, PercentPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PortfolioDto } from '@eam-js/finances/api';

/** Key figures of a portfolio: value, cash and the gains. */
@Component({
  selector: 'portfolio-summary',
  imports: [CurrencyPipe, PercentPipe, TranslocoDirective],
  template: `
    <dl
      *transloco="let t; prefix: 'finances.sec-investments'"
      class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
    >
      <div class="flex flex-col">
        <dt class="eamx-text-muted-xs">{{ t('total-value') }}</dt>
        <dd class="text-xl font-semibold tabular-nums">
          {{ portfolio().totalValue | currency: portfolio().currency }}
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="eamx-text-muted-xs">{{ t('holdings-value') }}</dt>
        <dd class="text-lg tabular-nums">
          {{ portfolio().holdingsValue | currency: portfolio().currency }}
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="eamx-text-muted-xs">{{ t('cash-balance') }}</dt>
        <dd class="text-lg tabular-nums">
          {{ portfolio().cashBalance | currency: portfolio().currency }}
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="eamx-text-muted-xs">{{ t('unrealized-gain') }}</dt>
        <dd
          class="text-lg tabular-nums"
          [class.text-error]="portfolio().unrealizedGain < 0"
          [class.text-success]="portfolio().unrealizedGain > 0"
        >
          {{ portfolio().unrealizedGain | currency: portfolio().currency }}
          @if (unrealizedPercent() !== null) {
            <span class="text-xs">
              ({{ unrealizedPercent() | percent: '1.1-1' }})
            </span>
          }
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="eamx-text-muted-xs">{{ t('realized-gain') }}</dt>
        <dd
          class="text-lg tabular-nums"
          [class.text-error]="portfolio().realizedGain < 0"
          [class.text-success]="portfolio().realizedGain > 0"
        >
          {{ portfolio().realizedGain | currency: portfolio().currency }}
        </dd>
      </div>
      <div class="flex flex-col">
        <dt class="eamx-text-muted-xs">{{ t('dividend-income') }}</dt>
        <dd class="text-lg tabular-nums">
          {{ portfolio().dividendIncome | currency: portfolio().currency }}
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
