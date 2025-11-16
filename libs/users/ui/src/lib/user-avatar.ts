import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { UserDto } from '@eam-js/users/api';

/**
 * @deprecated Use `PersonAvatar` from `@eam-js/persons/shared` instead.
 */
@Component({
  selector: 'user-avatar',
  imports: [AvatarComponent],
  template: `
    <eamx-avatar
      class="d-flex"
      shape="circle"
      [image]="imageUrl()"
      [label]="label()"
      [size]="size()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
