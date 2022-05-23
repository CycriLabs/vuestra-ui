import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'user-avatar',
  templateUrl: './user-avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarComponent {
  @Input() user: UserDto | null = null;
  @Input() size: 's' | 'm' | 'l' | 'xl' = 'm';

  get imageUrl() {
    return (
      this.user?.avatar && `http://localhost:3333/avatars/${this.user.avatar}`
    );
  }
}
