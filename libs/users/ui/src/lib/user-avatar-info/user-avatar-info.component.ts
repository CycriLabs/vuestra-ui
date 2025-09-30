import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UserDto } from '@eam-js/users/api';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';

@Component({
  selector: 'user-avatar-info',
  imports: [MatIconModule, UserAvatarComponent],
  templateUrl: './user-avatar-info.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarInfoComponent {
  readonly user = input.required<UserDto | null>();
  readonly size = input<'s' | 'm' | 'l' | 'xl'>('m');
}
