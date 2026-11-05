import { Component, computed, input } from '@angular/core';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  TranslocoCurrencyPipe,
  TranslocoDatePipe,
  TranslocoDecimalPipe,
} from '@vuestra/core/l10n';
import {
  DividendAmountMode,
  DividendPaymentDto,
  DividendPaymentType,
} from '@vuestra/finances/api';
import { SecurityAvatar } from '../security-avatar';

const TYPE_VARIANTS: Record<DividendPaymentType, TagVariant> = {
  RECEIVED: 'success',
  ANNOUNCED: 'info',
  ESTIMATED: 'default',
};

/**
 * Received and expected dividend payments, ordered by payment date; only the
 * payments of the `month` if set.
 */
@Component({
  selector: 'dividend-payment-list',
  imports: [
    SecurityAvatar,
    Tag,
    TranslocoCurrencyPipe,
    TranslocoDatePipe,
    TranslocoDecimalPipe,
    TranslocoDirective,
  ],
  template: `
    <ul
      *transloco="let t; prefix: 'finances.sec-dividends.payments'"
      class="divide-y"
    >
      @for (payment of filteredPayments(); track $index) {
        <li class="flex items-center gap-3 py-2.5" data-test="payment">
          <security-avatar
            [name]="payment.name"
            [securityId]="payment.securityId"
            [ticker]="payment.ticker"
          />

          <div class="flex min-w-0 grow flex-col">
            <span class="flex items-center gap-2 text-sm">
              <span class="font-medium">{{ payment.ticker }}</span>
              <span class="text-muted-foreground truncate text-xs">{{
                payment.name
              }}</span>
              <vx-tag data-test="type" [variant]="variants[payment.type]">
                {{ t('types.' + payment.type) }}
              </vx-tag>
            </span>
            <span class="text-muted-foreground truncate text-xs">
              {{ payment.paymentDate | translocoDate: { dateStyle: 'medium' } }}
              ·
              {{
                t('per-share', {
                  quantity:
                    payment.quantity
                    | translocoDecimal: { maximumFractionDigits: 6 },
                  amount:
                    payment.amountPerShare
                    | translocoCurrency
                      : 'symbol'
                      : { maximumFractionDigits: 6 }
                      : payment.securityCurrency,
                })
              }}
              @if (payment.exDate; as exDate) {
                ·
                {{
                  t('ex-date', {
                    date: exDate | translocoDate: { dateStyle: 'medium' },
                  })
                }}
              }
            </span>
          </div>

          <span
            class="flex shrink-0 flex-col items-end text-sm font-medium tabular-nums"
          >
            <span data-test="amount">
              {{
                payment[mode()] | translocoCurrency: 'symbol' : {} : currency()
              }}
            </span>
            @if (mode() === 'net' && payment.netEstimated) {
              <span
                class="text-muted-foreground text-xs"
                data-test="net-estimated"
              >
                {{ t('net-estimated') }}
              </span>
            }
          </span>
        </li>
      } @empty {
        <li class="text-muted-foreground py-4 text-center text-xs">
          {{ month() ? t('none-in-month') : t('none') }}
        </li>
      }
    </ul>
  `,
})
export class DividendPaymentList {
  readonly payments = input.required<DividendPaymentDto[]>();
  readonly mode = input<DividendAmountMode>('net');
  /** Currency of the net and gross amounts. */
  readonly currency = input.required<string>();
  /** Month to show the payments of, e.g. `2026-09`; all if not set. */
  readonly month = input<string | null>(null);

  protected readonly variants = TYPE_VARIANTS;

  protected readonly filteredPayments = computed(() => {
    const month = this.month();
    return month
      ? this.payments().filter(payment => payment.month === month)
      : this.payments();
  });
}
