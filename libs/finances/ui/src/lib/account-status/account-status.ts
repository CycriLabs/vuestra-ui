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
  imports: [BadgeComponent, AccountStatusPipe],
  selector: 'account-status',
  template: `<span>
    {{ account().status | accountStatus }}
    <eamx-badge pill="true" outline="true" [type]="type()" />
  </span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountStatus {
  readonly account = input.required<AccountDto>();

  readonly type = computed(() =>
    this.account().status === 'ACTIVE' ? 'success' : 'warning'
  );
}
