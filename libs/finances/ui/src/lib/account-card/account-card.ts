import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardImports } from '@vuestra/components/card';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { AccountDto } from '@vuestra/finances/api';
import {
  TranslocoCurrencyPipe,
  TranslocoDecimalPipe,
} from '@vuestra/core/l10n';
import { AccountStatus } from '../account-status';
import { AccountAvatar } from '../account-type';

@Component({
  selector: 'account-card',
  imports: [
    TranslocoCurrencyPipe,
    TranslocoDecimalPipe,
    RouterLink,
    CardImports,
    TranslocoDirective,
    AccountAvatar,
    AccountStatus,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <vx-card
        class="hover:bg-muted/40 h-full w-full cursor-pointer gap-4 py-4"
        [class.opacity-60]="inactive()"
        [routerLink]="['/finances', 'accounts', account().id]"
      >
        <vx-card-header class="gap-3 px-4">
          <account-avatar class="order-first" [account]="account()" />
          <vx-card-title class="truncate">{{ account().name }}</vx-card-title>
          <vx-card-subtitle class="truncate">
            {{ t('account-types.' + account().type) }}
            @if (account().subtype) {
              · {{ account().subtype }}
            }
            @if (account().institution; as institution) {
              · {{ institution.name }}
            }
          </vx-card-subtitle>
          @if (inactive()) {
            <account-status [account]="account()" />
          }
        </vx-card-header>

        <vx-card-content class="flex flex-col gap-3 px-4">
          <div class="flex flex-col">
            <span class="text-muted-foreground text-xs">
              {{ t('sec-accounts.balance') }}
            </span>
            <span class="text-2xl font-semibold tabular-nums">
              {{
                account().balance
                  | translocoCurrency: 'symbol' : {} : account().currency
              }}
            </span>
          </div>

          @if (facts().length) {
            <dl class="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              @for (fact of facts(); track fact.label) {
                <dt class="text-muted-foreground">{{ t(fact.label) }}</dt>
                <dd class="truncate text-right tabular-nums">
                  @switch (fact.format) {
                    @case ('currency') {
                      {{
                        fact.value
                          | translocoCurrency
                            : 'symbol'
                            : {}
                            : account().currency
                      }}
                    }
                    @case ('percent') {
                      {{
                        fact.value
                          | translocoDecimal: { maximumFractionDigits: 2 }
                      }}
                      %
                    }
                    @case ('number') {
                      {{ fact.value | translocoDecimal }}
                      @if (fact.unit) {
                        {{ t(fact.unit) }}
                      }
                    }
                    @case ('months') {
                      {{
                        t('sec-accounts.term-months', { months: fact.value })
                      }}
                    }
                    @default {
                      {{ fact.value }}
                    }
                  }
                </dd>
              }
            </dl>
          }

          @if (account().description) {
            <p class="text-muted-foreground line-clamp-2 text-xs break-words">
              {{ account().description }}
            </p>
          }
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
  // min-w-0, so the card fits its grid column instead of its longest text
  host: { class: 'block min-w-0' },
})
export class AccountCard {
  readonly account = input.required<AccountDto>();

  protected readonly inactive = computed(
    () => this.account().status !== 'ACTIVE'
  );
  protected readonly facts = computed(() => accountFacts(this.account()));
}

interface AccountFact {
  /** Translation key of the label. */
  label: string;
  value: number | string;
  format: 'currency' | 'percent' | 'number' | 'months' | 'text';
  /** Translation key of the unit. */
  unit?: string;
}

function fact(
  label: string,
  value: number | string | null | undefined,
  format: AccountFact['format'],
  unit?: string
): AccountFact[] {
  return value === null || value === undefined || value === ''
    ? []
    : [{ label: `sec-accounts.${label}`, value, format, unit }];
}

/** Key figures of an account depending on its type. */
function accountFacts(account: AccountDto): AccountFact[] {
  const { creditCard, loan, property, vehicle } = account;
  const facts: AccountFact[] = [];

  if (account.balanceType === 'INVESTMENT') {
    facts.push(
      ...fact('cash', account.cashBalance, 'currency'),
      ...fact('holdings', account.balance - account.cashBalance, 'currency')
    );
  }

  switch (account.type) {
    case 'CREDIT_CARD':
      facts.push(
        ...fact('available-credit', creditCard?.availableCredit, 'currency'),
        ...fact('apr', creditCard?.apr, 'percent')
      );
      break;
    case 'LOAN':
      facts.push(
        ...fact('interest-rate', loan?.interestRate, 'percent'),
        ...fact('term', loan?.termMonths, 'months')
      );
      break;
    case 'PROPERTY':
      facts.push(
        ...fact('year-built', property?.yearBuilt, 'text'),
        ...fact(
          'area',
          property?.areaValue,
          'number',
          property?.areaUnit ? `area-units.${property.areaUnit}` : undefined
        )
      );
      break;
    case 'VEHICLE':
      facts.push(
        ...fact(
          'vehicle',
          [vehicle?.make, vehicle?.model, vehicle?.year]
            .filter(Boolean)
            .join(' '),
          'text'
        ),
        ...fact(
          'mileage',
          vehicle?.mileageValue,
          'number',
          vehicle?.mileageUnit
            ? `mileage-units.${vehicle.mileageUnit}`
            : undefined
        )
      );
      break;
  }

  return facts;
}
