import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { UserDto } from '@eam-js/users/api';
import { UserAvatarInfoComponent } from '../user-avatar-info/user-avatar-info.component';

@Component({
  standalone: true,
  imports: [CommonModule, MatButtonModule, UserAvatarInfoComponent],
  selector: 'user-popover',
  templateUrl: './user-popover.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserPopoverComponent {
  user = input.required<UserDto | null>();

  openProfile() {
    // Open user profile
  }
}
