import { Component, computed, input } from '@angular/core';
import { Tag } from '@eam-js/components/tag';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatusPipe } from './account-status.pipe';

@Component({
  selector: 'account-status',
  imports: [Tag, AccountStatusPipe],
  template: `
    <eamx-tag [variant]="type()">{{
      account().status | accountStatus
    }}</eamx-tag>
  `,
})
export class AccountStatus {
  readonly account = input.required<AccountDto>();

  readonly type = computed(() =>
    this.account().status === 'ACTIVE' ? 'success' : 'warning'
  );
}
