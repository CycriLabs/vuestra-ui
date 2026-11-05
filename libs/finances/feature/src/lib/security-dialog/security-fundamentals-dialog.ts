import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { SecurityDto } from '@vuestra/finances/api';
import {
  SECURITIES_KEYS,
  SecuritiesApiService,
} from '@vuestra/finances/data-access';
import { SecurityKeyFigure, SecurityKeyFigures } from '@vuestra/finances/ui';
import { lastValueFrom } from 'rxjs';

export interface SecurityFundamentalsDialogData {
  security: Pick<SecurityDto, 'id' | 'ticker' | 'name'>;
}

/** The figures in display order; fractions are shown as percent. */
const FIGURES: SecurityKeyFigure[] = [
  { key: 'price', label: 'figures.price', format: 'currency' },
  { key: 'marketCap', label: 'figures.marketCap', format: 'compact' },
  {
    key: 'fiftyTwoWeekLow',
    label: 'figures.fiftyTwoWeekLow',
    format: 'currency',
  },
  {
    key: 'fiftyTwoWeekHigh',
    label: 'figures.fiftyTwoWeekHigh',
    format: 'currency',
  },
  { key: 'trailingPe', label: 'figures.trailingPe', format: 'ratio' },
  { key: 'forwardPe', label: 'figures.forwardPe', format: 'ratio' },
  { key: 'priceToSales', label: 'figures.priceToSales', format: 'ratio' },
  { key: 'priceToBook', label: 'figures.priceToBook', format: 'ratio' },
  { key: 'pegRatio', label: 'figures.pegRatio', format: 'ratio' },
  {
    key: 'enterpriseToEbitda',
    label: 'figures.enterpriseToEbitda',
    format: 'ratio',
  },
  { key: 'trailingEps', label: 'figures.trailingEps', format: 'currency' },
  { key: 'dividendYield', label: 'figures.dividendYield', format: 'percent' },
  { key: 'profitMargin', label: 'figures.profitMargin', format: 'percent' },
  { key: 'returnOnEquity', label: 'figures.returnOnEquity', format: 'percent' },
  { key: 'beta', label: 'figures.beta', format: 'ratio' },
];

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
    SecurityKeyFigures,
    SkeletonComponent,
    TranslocoDatePipe,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-investments'">
      <div icon="query_stats" vx-dialog-title>
        {{ t('fundamentals-title', { ticker: data.security.ticker }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          <span class="text-muted-foreground text-xs">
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
            <security-key-figures
              [figures]="figures"
              [fundamentals]="fundamentals"
            />
            <span class="text-muted-foreground text-xs">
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

  protected readonly figures = FIGURES;

  protected readonly query = injectQuery(() => ({
    queryKey: SECURITIES_KEYS.fundamentals(this.data.security.id),
    queryFn: () =>
      lastValueFrom(this.service.readFundamentals(this.data.security.id)),
    // 404 and 503 won't resolve by retrying right away
    retry: false,
  }));
}
