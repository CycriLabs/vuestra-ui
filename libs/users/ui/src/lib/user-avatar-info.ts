import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { UserDto } from '@eam-js/users/api';
import { UserAvatar } from './user-avatar';

/**
 * @deprecated Use `PersonCard` from `@eam-js/persons/shared` instead.
 */
@Component({
  selector: 'user-avatar-info',
  imports: [MatIcon, UserAvatar],
  template: `
    <div class="d-flex align-items-center">
      <user-avatar class="d-block" [size]="size()" [user]="user()" />

      <div class="ml-3">
        <h2 class="mat-h2 m-0">
          {{ user().name }}
          <span class="mat-small text-muted">{{ user().fullName }}</span>
        </h2>

        @if (user().location) {
          <span class="d-flex align-items-center mat-small">
            <mat-icon>location_pin</mat-icon>
            {{ user().location }}
          </span>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserAvatarInfo {
  readonly user = input.required<UserDto>();
  readonly size = input<'s' | 'm' | 'l' | 'xl'>('m');
}
