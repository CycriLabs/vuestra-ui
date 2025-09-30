import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterModule } from '@angular/router';
import { UserDto } from '@eam-js/users/api';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';

@Component({
  selector: 'logged-in-user-menu',
  imports: [
    RouterModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    UserAvatarComponent,
  ],
  templateUrl: './logged-in-user-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex' },
})
export class LoggedInUserMenuComponent {
  readonly user = input.required<UserDto | null>();

  readonly signIn = output<void>();
  readonly signOut = output<void>();

  readonly loggedIn = computed(() => !!this.user());
}
