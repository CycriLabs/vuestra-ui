import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { Badge } from '@eam-js/components/badge';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatusPipe } from './account-status.pipe';

@Component({
  selector: 'account-status',
  imports: [Badge, AccountStatusPipe],
  template: `
    <eamx-badge [label]="account().status | accountStatus" [type]="type()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountStatus {
  readonly account = input.required<AccountDto>();

  readonly type = computed(() =>
    this.account().status === 'ACTIVE' ? 'success' : 'warning'
  );
}
