import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatus } from '../account-status';

@Component({
  selector: 'account-card-mini',
  imports: [RouterLink, AvatarComponent, AccountStatus],
  template: `
    <a
      class="flex items-center gap-2"
      [routerLink]="['/finances/accounts', account().id]"
    >
      <eamx-avatar shape="circle" shortLabel="true" [label]="account().name" />

      <div class="flex grow flex-col">
        <div class="flex items-center gap-2">
          <span class="eamx-text-bold grow">{{ account().name }}</span>
          <account-status [account]="account()" />
        </div>
        <span class="eamx-text-sm">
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
