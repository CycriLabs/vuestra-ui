import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'user-avatar-info',
  templateUrl: './user-avatar-info.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarInfoComponent {
  @Input() user: UserDto | null = null;
  @Input() size: 's' | 'm' | 'l' | 'xl' = 'm';
}
