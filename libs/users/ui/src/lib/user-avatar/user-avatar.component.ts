import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'user-avatar',
  imports: [AvatarComponent],
  templateUrl: './user-avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarComponent {
  readonly user = input.required<UserDto | null>();
  readonly size = input<'s' | 'm' | 'l' | 'xl'>('m');

  // TODO(Marc): url to avatar must not be static
  readonly imageUrl = computed(
    () =>
      this.user()?.avatar &&
      `http://localhost:3333/avatars/${this.user()!.avatar}`
  );
  readonly hasAvatar = computed(() => !!this.user()?.avatar);
  readonly label = computed(() =>
    !this.hasAvatar() ? this.user()?.name?.[0].toUpperCase() : undefined
  );
}
