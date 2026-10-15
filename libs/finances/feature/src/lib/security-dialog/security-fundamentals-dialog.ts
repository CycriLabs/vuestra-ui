import { Component, computed, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { NotificationBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import {
  type NumberFormatOptions,
  TranslocoCurrencyPipe,
  TranslocoDatePipe,
  TranslocoDecimalPipe,
  TranslocoPercentPipe,
} from '@eam-js/core/l10n';
import { SecurityDto, SecurityFundamentalsDto } from '@eam-js/finances/api';
import {
  SECURITIES_KEYS,
  SecuritiesApiService,
} from '@eam-js/finances/data-access';
import { lastValueFrom } from 'rxjs';

export interface SecurityFundamentalsDialogData {
  security: Pick<SecurityDto, 'id' | 'ticker' | 'name'>;
}

type FigureFormat = 'currency' | 'compact' | 'percent' | 'ratio';

interface Figure {
  key: keyof SecurityFundamentalsDto;
  format: FigureFormat;
  value?: number;
}

/** The figures in display order; fractions are shown as percent. */
const FIGURES: Omit<Figure, 'value'>[] = [
  { key: 'price', format: 'currency' },
  { key: 'marketCap', format: 'compact' },
  { key: 'fiftyTwoWeekLow', format: 'currency' },
  { key: 'fiftyTwoWeekHigh', format: 'currency' },
  { key: 'trailingPe', format: 'ratio' },
  { key: 'forwardPe', format: 'ratio' },
  { key: 'priceToSales', format: 'ratio' },
  { key: 'priceToBook', format: 'ratio' },
  { key: 'pegRatio', format: 'ratio' },
  { key: 'enterpriseToEbitda', format: 'ratio' },
  { key: 'trailingEps', format: 'currency' },
  { key: 'dividendYield', format: 'percent' },
  { key: 'profitMargin', format: 'percent' },
  { key: 'returnOnEquity', format: 'percent' },
  { key: 'beta', format: 'ratio' },
];

const TWO_DIGITS: NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};
// transloco-locale passes the options on to Intl.NumberFormat, but its type
// lacks the notation
const COMPACT: Intl.NumberFormatOptions = {
  notation: 'compact',
  maximumFractionDigits: 2,
};

/**
 * Shows the key figures of a security, e.g. its valuation ratios, as
 * provided by the market data provider.
 */
@Component({
  selector: 'security-fundamentals-dialog',
  imports: [
    Button,
    DialogImports,
    NotificationBox,
    SkeletonComponent,
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    TranslocoDecimalPipe,
    TranslocoDirective,
    TranslocoPercentPipe,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-investments'">
      <div icon="query_stats" vx-dialog-title>
        {{ t('fundamentals-title', { ticker: data.security.ticker }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          <span class="vx-text-muted-xs">
            {{ data.security.name }}
            @if (query.data()?.sector) {
              · {{ query.data()?.sector }}
            }
            @if (query.data()?.industry) {
              · {{ query.data()?.industry }}
            }
          </span>

          @if (query.error(); as error) {
            @switch (error.status) {
              @case (404) {
                <vx-notification-box type="info">
                  {{ t('fundamentals-not-found') }}
                </vx-notification-box>
              }
              @case (503) {
                <vx-notification-box type="warning">
                  {{ t('fundamentals-unavailable') }}
                </vx-notification-box>
              }
              @default {
                <vx-notification-box type="error">
                  {{ error.message }}
                </vx-notification-box>
              }
            }
          } @else if (query.data(); as fundamentals) {
            <dl class="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
              @for (figure of figures(); track figure.key) {
                <div class="flex flex-col">
                  <dt class="vx-text-muted-xs">
                    {{ t('figures.' + figure.key) }}
                  </dt>
                  <dd class="font-medium tabular-nums">
                    @if (figure.value === undefined) {
                      –
                    } @else {
                      @switch (figure.format) {
                        @case ('currency') {
                          {{
                            figure.value
                              | translocoCurrency
                                : 'symbol'
                                : {}
                                : fundamentals.currency
                          }}
                        }
                        @case ('compact') {
                          @if (fundamentals.currency) {
                            {{
                              figure.value
                                | translocoCurrency
                                  : 'symbol'
                                  : compact
                                  : fundamentals.currency
                            }}
                          } @else {
                            {{ figure.value | translocoDecimal: compact }}
                          }
                        }
                        @case ('percent') {
                          {{ figure.value | translocoPercent: twoDigits }}
                        }
                        @default {
                          {{ figure.value | translocoDecimal: twoDigits }}
                        }
                      }
                    }
                  </dd>
                </div>
              }
            </dl>
            <span class="vx-text-muted-xs">
              {{
                t('fundamentals-source', {
                  provider: fundamentals.provider,
                  symbol: fundamentals.symbol,
                  date:
                    fundamentals.retrievedAt
                    | translocoDate
                      : { dateStyle: 'medium', timeStyle: 'short' },
                })
              }}
            </span>
          } @else {
            <div class="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
              @for (i of [1, 2, 3, 4, 5, 6, 7, 8, 9]; track i) {
                <vx-skeleton height="2.5rem" width="100%" />
              }
            </div>
          }
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button type="button" vx-button (click)="dialogRef.close()">
          {{ t('close') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class SecurityFundamentalsDialog {
  private readonly service = inject(SecuritiesApiService);
  protected readonly dialogRef = inject<DialogRef<void>>(DialogRef);
  protected readonly data = inject<SecurityFundamentalsDialogData>(DIALOG_DATA);

  protected readonly twoDigits = TWO_DIGITS;
  protected readonly compact = COMPACT as NumberFormatOptions;

  protected readonly query = injectQuery(() => ({
    queryKey: SECURITIES_KEYS.fundamentals(this.data.security.id),
    queryFn: () =>
      lastValueFrom(this.service.readFundamentals(this.data.security.id)),
    // 404 and 503 won't resolve by retrying right away
    retry: false,
  }));

  protected readonly figures = computed<Figure[]>(() => {
    const fundamentals = this.query.data();
    return FIGURES.map(figure => {
      const value = fundamentals?.[figure.key];
      return {
        ...figure,
        // without a currency, amounts are shown as plain numbers
        format:
          !fundamentals?.currency && figure.format === 'currency'
            ? 'ratio'
            : figure.format,
        value: typeof value === 'number' ? value : undefined,
      };
    });
  });
}
