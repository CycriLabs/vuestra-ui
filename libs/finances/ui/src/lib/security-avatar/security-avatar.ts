import { Component, computed, input } from '@angular/core';
import { Avatar } from '@eam-js/components/avatar';

/** The parts of a security, position, trade or instrument the avatar needs. */
export interface SecurityAvatarSource {
  ticker: string;
  name?: string;
  iconUrl?: string | null;
}

/**
 * Shows the logo of a security if the backend knows one and it can be loaded,
 * otherwise the first letter of its ticker.
 */
@Component({
  selector: 'security-avatar',
  imports: [Avatar],
  template: `
    <vx-avatar
      shortLabel
      [ariaLabel]="security().name ?? security().ticker"
      [image]="image()"
      [label]="security().ticker"
      [size]="size()"
    />
  `,
  host: { class: 'inline-flex shrink-0' },
})
export class SecurityAvatar {
  readonly security = input.required<SecurityAvatarSource>();
  readonly size = input<'s' | 'm' | 'l'>('m');

  protected readonly image = computed(
    () => this.security().iconUrl || undefined
  );
}
