import { Component, computed, input } from '@angular/core';
import { Avatar } from '@vuestra/components/avatar';
import { UserDto } from '@vuestra/users/api';

/**
 * @deprecated Use `PersonAvatar` from `@vuestra/persons/shared` instead.
 */
@Component({
  selector: 'user-avatar',
  imports: [Avatar],
  template: `
    <vx-avatar
      class="flex"
      shape="circle"
      [image]="imageUrl()"
      [label]="label()"
      [size]="size()"
    />
  `,
})
export class UserAvatar {
  readonly user = input.required<UserDto>();
  readonly size = input<'s' | 'm' | 'l' | 'xl'>('m');

  // TODO(Marc): url to avatar must not be static
  readonly imageUrl = computed(
    () =>
      this.user()?.avatar &&
      `http://localhost:3333/avatars/${this.user().avatar}`
  );
  readonly hasAvatar = computed(() => !!this.user().avatar);
  readonly label = computed(() =>
    !this.hasAvatar() ? this.user().name?.[0]?.toUpperCase() : undefined
  );
}
