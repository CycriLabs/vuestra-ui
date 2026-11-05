import { Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  type NumberFormatOptions,
  TranslocoCurrencyPipe,
  TranslocoDatePipe,
  TranslocoDecimalPipe,
  TranslocoPercentPipe,
} from '@vuestra/core/l10n';
import {
  SecurityFundamentalsDto,
  WatchlistKeyFiguresDto,
} from '@vuestra/finances/api';

/**
 * How a figure is shown: amounts in the security's currency, amounts in
 * compact notation, fractions as percent, plain ratios or instants.
 */
export type SecurityKeyFigureFormat =
  | 'currency'
  | 'compact'
  | 'percent'
  | 'ratio'
  | 'datetime';

/**
 * The figures of a security, e.g. its fundamentals or the key figures of a
 * watched security.
 */
export type SecurityKeyFigureValues =
  | SecurityFundamentalsDto
  | WatchlistKeyFiguresDto;

export interface SecurityKeyFigure {
  key: keyof SecurityFundamentalsDto;
  /** Translation key below `finances.sec-investments`. */
  label: string;
  format: SecurityKeyFigureFormat;
}

/** The figures shown by default. */
export const SECURITY_KEY_FIGURES: SecurityKeyFigure[] = [
  { key: 'marketCap', label: 'figures.marketCap', format: 'compact' },
  { key: 'trailingPe', label: 'figures.trailingPe', format: 'ratio' },
  { key: 'priceToBook', label: 'figures.priceToBook', format: 'ratio' },
  { key: 'dividendYield', label: 'figures.dividendYield', format: 'percent' },
  { key: 'trailingEps', label: 'figures.trailingEps', format: 'currency' },
  { key: 'retrievedAt', label: 'figures.retrievedAt', format: 'datetime' },
];

interface FigureValue extends SecurityKeyFigure {
  value?: number | string;
}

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
 * Shows key figures of a security, e.g. its valuation ratios, formatted with
 * the app locale; missing figures are shown as not available.
 */
@Component({
  selector: 'security-key-figures',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    TranslocoDecimalPipe,
    TranslocoDirective,
    TranslocoPercentPipe,
  ],
  template: `
    <dl
      *transloco="let t; prefix: 'finances.sec-investments'"
      class="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3"
    >
      @for (figure of values(); track figure.key) {
        <div class="flex flex-col">
          <dt class="text-muted-foreground text-xs">{{ t(figure.label) }}</dt>
          <dd class="font-medium tabular-nums">
            @if (figure.value === undefined) {
              {{ t('not-available') }}
            } @else {
              @switch (figure.format) {
                @case ('currency') {
                  {{
                    figure.value | translocoCurrency: 'symbol' : {} : currency()
                  }}
                }
                @case ('compact') {
                  @if (currency()) {
                    {{
                      figure.value
                        | translocoCurrency: 'symbol' : compact : currency()
                    }}
                  } @else {
                    {{ figure.value | translocoDecimal: compact }}
                  }
                }
                @case ('percent') {
                  {{ figure.value | translocoPercent: twoDigits }}
                }
                @case ('datetime') {
                  {{
                    figure.value
                      | translocoDate
                        : { dateStyle: 'medium', timeStyle: 'short' }
                  }}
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
  `,
})
export class SecurityKeyFigures {
  readonly fundamentals = input.required<SecurityKeyFigureValues>();
  readonly figures = input<SecurityKeyFigure[]>(SECURITY_KEY_FIGURES);

  protected readonly twoDigits = TWO_DIGITS;
  protected readonly compact = COMPACT as NumberFormatOptions;

  protected readonly currency = computed(
    () => this.fundamentals().currency ?? undefined
  );

  protected readonly values = computed<FigureValue[]>(() => {
    const fundamentals = this.fundamentals();
    return this.figures().map(figure => {
      const value = fundamentals[figure.key];
      return {
        ...figure,
        // without a currency, amounts are shown as plain numbers
        format:
          !fundamentals.currency && figure.format === 'currency'
            ? 'ratio'
            : figure.format,
        value: isPresent(value, figure.format) ? value : undefined,
      };
    });
  });
}

function isPresent(
  value: unknown,
  format: SecurityKeyFigureFormat
): value is number | string {
  return format === 'datetime'
    ? typeof value === 'string' && value !== ''
    : typeof value === 'number' && Number.isFinite(value);
}
