import { Component, computed, input } from '@angular/core';
import { Avatar } from '@vuestra/components/avatar';
import { AccountDto } from '@vuestra/finances/api';
import { AccountTypeIcons } from './account-type-icons';

/**
 * Shows the institution's icon if available, otherwise an icon for the
 * account type in the institution's color (or the primary color).
 */
@Component({
  selector: 'account-avatar',
  imports: [Avatar],
  template: `
    <vx-avatar
      shape="circle"
      [ariaLabel]="account().institution?.name"
      [color]="color()"
      [icon]="image() ? undefined : icon()"
      [image]="image()"
      [size]="size()"
    />
  `,
  host: { class: 'inline-flex shrink-0' },
})
export class AccountAvatar {
  readonly account = input.required<AccountDto>();
  readonly size = input<'s' | 'm' | 'l'>('m');

  protected readonly image = computed(
    () => this.account().institution?.iconUrl || undefined
  );
  protected readonly color = computed(
    () => this.account().institution?.color || 'var(--color-primary)'
  );
  protected readonly icon = computed(
    () => AccountTypeIcons[this.account().type]
  );
}
