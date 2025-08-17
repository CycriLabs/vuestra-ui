import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatusPipe } from '../account-status/account-status.pipe';

@Component({
  imports: [RouterLink, AvatarComponent, AccountStatusPipe],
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
          <span class="text-small">{{ account().status | accountStatus }}</span>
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
