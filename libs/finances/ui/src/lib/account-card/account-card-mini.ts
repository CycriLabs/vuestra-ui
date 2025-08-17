import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatus } from '../account-status';

@Component({
  imports: [RouterLink, AvatarComponent, AccountStatus],
  selector: 'account-card-mini',
  template: `
    <a
      class="d-flex align-items-center gap-2"
      [routerLink]="['/finances/accounts', account().id]"
    >
      <eamx-avatar shape="circle" shortLabel="true" [label]="account().name" />

      <div class="d-flex flex-column flex-grow-1">
        <div class="d-flex align-items-center mb-1 gap-2">
          <span class="flex-grow-1 mat-body-strong">{{ account().name }}</span>
          <account-status class="text-small" [account]="account()" />
        </div>
        <span>{{ account().description || '&nbsp;' }}</span>
      </div>
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardMini {
  readonly account = input.required<AccountDto>();
}
