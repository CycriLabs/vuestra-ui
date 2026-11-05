import { Component, input } from '@angular/core';
import { AccountDto } from '@vuestra/finances/api';
import { TranslocoCurrencyPipe } from '@vuestra/core/l10n';
import { AccountAvatar } from '../account-type/account-avatar';

/**
 * Compact account entry for selects: avatar, name and balance.
 */
@Component({
  selector: 'account-option',
  imports: [TranslocoCurrencyPipe, AccountAvatar],
  template: `
    <account-avatar size="s" [account]="account()" />
    <span class="truncate">{{ account().name }}</span>
    <span class="text-muted-foreground ml-auto shrink-0 text-xs tabular-nums">
      {{
        account().balance
          | translocoCurrency: 'symbol' : {} : account().currency
      }}
    </span>
  `,
  host: { class: 'flex min-w-0 grow items-center gap-2' },
})
export class AccountOption {
  readonly account = input.required<AccountDto>();
}
