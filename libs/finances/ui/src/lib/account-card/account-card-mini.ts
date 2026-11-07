import { Component, computed, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { AccountDto } from '@vuestra/finances/api';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';
import { AccountStatus } from '../account-status';
import { AccountAvatar } from '../account-type';

@Component({
  selector: 'account-card-mini',
  imports: [
    TranslocoCurrencyPipe,
    RouterLink,
    RouterLinkActive,
    TranslocoDirective,
    AccountAvatar,
    AccountStatus,
  ],
  template: `
    <a
      *transloco="let t; prefix: 'finances'"
      ariaCurrentWhenActive="page"
      class="not-aria-[current=page]:hover:bg-muted text-foreground flex items-center gap-2 rounded-md px-2 py-1.5"
      routerLinkActive="bg-secondary ring-primary/35 ring-1"
      [class.opacity-60]="inactive()"
      [routerLink]="['/finances/accounts', account().id]"
    >
      <span
        class="bg-card grid size-8 shrink-0 place-items-center rounded-lg border"
      >
        <account-avatar size="s" [account]="account()" />
      </span>

      <div class="flex min-w-0 grow flex-col">
        <div class="flex items-center gap-2">
          <span class="grow truncate font-semibold">{{ account().name }}</span>
          <span class="font-semibold whitespace-nowrap tabular-nums">
            {{
              account().balance
                | translocoCurrency: 'symbol' : {} : account().currency
            }}
          </span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-muted-foreground grow truncate text-xs">
            {{ t('account-types.' + account().type) }}
            @if (account().institution; as institution) {
              · {{ institution.name }}
            }
          </span>
          @if (inactive()) {
            <account-status [account]="account()" />
          }
        </div>
      </div>
    </a>
  `,
})
export class AccountCardMini {
  readonly account = input.required<AccountDto>();

  protected readonly inactive = computed(
    () => this.account().status !== 'ACTIVE'
  );
}
