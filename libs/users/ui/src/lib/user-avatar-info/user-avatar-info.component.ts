import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UserDto } from '@eam-js/users/api';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';

@Component({
  standalone: true,
  imports: [CommonModule, MatIconModule, UserAvatarComponent],
  selector: 'user-avatar-info',
  templateUrl: './user-avatar-info.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarInfoComponent {
  @Input({ required: true }) user: UserDto | null = null;
  @Input() size: 's' | 'm' | 'l' | 'xl' = 'm';
}
