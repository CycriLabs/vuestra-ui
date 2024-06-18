import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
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
  @Input({ required: true }) user: UserDto | null = null;
  @Input() size: 's' | 'm' | 'l' | 'xl' = 'm';

  get imageUrl() {
    return (
      this.user?.avatar && `http://localhost:3333/avatars/${this.user.avatar}`
    );
  }
}
