import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Avatar } from '@eam-js/components/avatar';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatus } from '../account-status';

@Component({
  selector: 'account-card-mini',
  imports: [RouterLink, Avatar, AccountStatus],
  template: `
    <a
      class="flex items-center gap-2"
      [routerLink]="['/finances/accounts', account().id]"
    >
      <vx-avatar shape="circle" shortLabel="true" [label]="account().name" />

      <div class="flex grow flex-col">
        <div class="flex items-center gap-2">
          <span class="vx-text-bold grow">{{ account().name }}</span>
          <account-status [account]="account()" />
        </div>
        <span class="vx-text-sm">
          {{ account().description || '&nbsp;' }}
        </span>
      </div>
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardMini {
  readonly account = input.required<AccountDto>();
}
