import {
  ChangeDetectionStrategy,
  Component,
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
  template: `
    @if (user(); as user) {
      <user-avatar
        class="cursor-pointer"
        [matMenuTriggerFor]="menu"
        [user]="user"
      />
    } @else {
      <button mat-icon-button (click)="signIn.emit()">
        <mat-icon>lock</mat-icon>
      </button>
    }

    <mat-menu #menu="matMenu">
      <button mat-menu-item [routerLink]="['users/profiles']">
        <mat-icon>account_circle</mat-icon>
        <span>Profile</span>
      </button>

      <mat-divider />

      <button mat-menu-item routerLink="settings">
        <mat-icon>settings</mat-icon>
        <span>Settings</span>
      </button>

      <mat-divider />

      <button mat-menu-item (click)="signOut.emit()">
        <mat-icon>exit_to_app</mat-icon>
        <span>Sign out</span>
      </button>
    </mat-menu>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex' },
})
export class LoggedInUserMenuComponent {
  readonly user = input<UserDto | null>();

  readonly signIn = output<void>();
  readonly signOut = output<void>();
}
