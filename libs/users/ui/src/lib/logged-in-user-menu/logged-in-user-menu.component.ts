import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'logged-in-user-menu',
  templateUrl: './logged-in-user-menu.component.html',
  styleUrls: ['./logged-in-user-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex' },
})
export class LoggedInUserMenuComponent {
  @Input() user: UserDto | null = null;

  @Output() signIn = new EventEmitter<void>();
  @Output() signOut = new EventEmitter<void>();

  get loggedIn() {
    return !!this.user;
  }
}
