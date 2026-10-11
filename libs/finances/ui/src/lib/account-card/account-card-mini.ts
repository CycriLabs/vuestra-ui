import { Component, computed, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountDto } from '@eam-js/finances/api';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';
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
      class="hover:bg-muted text-foreground flex items-center gap-2 rounded-md px-2 py-1.5"
      routerLinkActive="bg-muted"
      [class.opacity-60]="inactive()"
      [routerLink]="['/finances/accounts', account().id]"
    >
      <account-avatar [account]="account()" />

      <div class="flex min-w-0 grow flex-col">
        <div class="flex items-center gap-2">
          <span class="eamx-text-bold grow truncate">{{ account().name }}</span>
          <span class="eamx-text-semibold whitespace-nowrap tabular-nums">
            {{
              account().balance
                | translocoCurrency: 'symbol' : {} : account().currency
            }}
          </span>
        </div>
        <div class="flex items-center gap-2">
          <span class="eamx-text-muted-xs grow truncate">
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
