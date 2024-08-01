import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { AvatarComponent } from '@eam-js/components/avatar';
import { UserDto } from '@eam-js/users/api';

@Component({
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  selector: 'user-avatar',
  templateUrl: './user-avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarComponent {
  user = input.required<UserDto | null>();
  size = input<'s' | 'm' | 'l' | 'xl'>('m');

  // TODO(Marc): url to avatar must not be static
  imageUrl = computed(
    () =>
      this.user()?.avatar &&
      `http://localhost:3333/avatars/${this.user()!.avatar}`
  );
  hasAvatar = computed(() => !!this.user()?.avatar);
  label = computed(() =>
    !this.hasAvatar() ? this.user()?.name?.[0].toUpperCase() : undefined
  );
}
