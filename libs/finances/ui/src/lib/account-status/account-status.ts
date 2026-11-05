import { Component, computed, input } from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { AccountDto } from '@vuestra/finances/api';
import { AccountStatusPipe } from './account-status.pipe';

@Component({
  selector: 'account-status',
  imports: [Tag, AccountStatusPipe],
  template: `
    <vx-tag [variant]="type()">{{ account().status | accountStatus }}</vx-tag>
  `,
})
export class AccountStatus {
  readonly account = input.required<AccountDto>();

  readonly type = computed(() =>
    this.account().status === 'ACTIVE' ? 'success' : 'warning'
  );
}
