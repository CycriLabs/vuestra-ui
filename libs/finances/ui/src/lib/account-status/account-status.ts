import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { BadgeComponent } from '@eam-js/components/badge';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatusPipe } from './account-status.pipe';

@Component({
  selector: 'account-status',
  imports: [BadgeComponent, AccountStatusPipe],
  template: `
    <eamx-badge [type]="type()">
      {{ account().status | accountStatus }}
    </eamx-badge>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountStatus {
  readonly account = input.required<AccountDto>();

  readonly type = computed(() =>
    this.account().status === 'ACTIVE' ? 'success' : 'warning'
  );
}
