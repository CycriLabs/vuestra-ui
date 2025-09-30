import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { UserDto } from '@eam-js/users/api';
import { UserAvatarInfoComponent } from '../user-avatar-info/user-avatar-info.component';

@Component({
  selector: 'user-popover',
  imports: [MatButtonModule, UserAvatarInfoComponent],
  template: `
    <user-avatar-info [user]="user()" />

    @if (user() && !!user()!.id) {
      <div class="text-end">
        <button mat-stroked-button (click)="openProfile()">View Profile</button>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserPopoverComponent {
  readonly user = input.required<UserDto | null>();

  openProfile() {
    // Open user profile
  }
}
