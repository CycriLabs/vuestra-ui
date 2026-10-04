import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { AccountDto } from '@eam-js/finances/api';
import { AccountAvatar } from '../account-type/account-avatar';

/**
 * Compact account entry for selects: avatar, name and balance.
 */
@Component({
  selector: 'account-option',
  imports: [CurrencyPipe, AccountAvatar],
  template: `
    <account-avatar size="s" [account]="account()" />
    <span class="truncate">{{ account().name }}</span>
    <span class="eamx-text-muted-xs ml-auto shrink-0 tabular-nums">
      {{ account().balance | currency: account().currency }}
    </span>
  `,
  host: { class: 'flex min-w-0 grow items-center gap-2' },
})
export class AccountOption {
  readonly account = input.required<AccountDto>();
}
