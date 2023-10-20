import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterModule } from '@angular/router';
import { UserDto } from '@eam-js/users/api';
import { UserAvatarComponent } from '../user-avatar/user-avatar.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    UserAvatarComponent,
  ],
  selector: 'logged-in-user-menu',
  templateUrl: './logged-in-user-menu.component.html',
  styleUrls: ['./logged-in-user-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex' },
})
export class LoggedInUserMenuComponent {
  @Input({ required: true }) user: UserDto | null = null;

  @Output() signIn = new EventEmitter<void>();
  @Output() signOut = new EventEmitter<void>();

  get loggedIn() {
    return !!this.user;
  }
}
