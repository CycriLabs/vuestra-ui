import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Divider } from '@eam-js/components/divider';
import { Icon } from '@eam-js/components/icon';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { AuthService } from '@eam-js/core/auth';
import { injectQuery } from '@eam-js/core/http';
import { PersonAvatar, PersonAvatarModel } from '@eam-js/persons/shared';
import { UsersRepository } from '@eam-js/users/data-access';
import { truthy } from '@eam-js/utilities/rxjs';

@Component({
  selector: 'logged-in-user-menu',
  imports: [
    RouterLink,
    MatIcon,
    MatMenuModule,
    MatTooltip,
    Button,
    Divider,
    Icon,
    SkeletonComponent,
    PersonAvatar,
  ],
  template: `
    @if (user()) {
      @if (person.isSuccess()) {
        <person-avatar
          class="cursor-pointer"
          [matMenuTriggerFor]="menu"
          [person]="person.data()"
        />
      } @else if (person.isError()) {
        <person-avatar
          class="logged-in-user-warn cursor-pointer"
          matTooltip="No person profile found for this user"
          [matMenuTriggerFor]="menu"
          [person]="placeholder()"
        />
      } @else if (person.isLoading()) {
        <eamx-skeleton size="28px" type="circle" />
      }
    } @else {
      <button eamxButton variant="none" (click)="onSignIn()">
        <eamx-icon>lock</eamx-icon>
      </button>
    }

    <mat-menu #menu="matMenu">
      <button mat-menu-item routerLink="users/profiles">
        <mat-icon>account_circle</mat-icon>
        <span>Profile</span>
      </button>

      <eamx-divider />

      <button mat-menu-item routerLink="profile/settings">
        <mat-icon>settings</mat-icon>
        <span>Settings</span>
      </button>

      <eamx-divider />

      <button mat-menu-item (click)="onSignOut()">
        <mat-icon>exit_to_app</mat-icon>
        <span>Sign out</span>
      </button>
    </mat-menu>
  `,
  styles: [
    `
      .logged-in-user-warn .eamx-avatar .avatar {
        background-color: color-mix(
          in srgb,
          var(--eam-sys-error-container) 60%,
          transparent
        ) !important;
        color: var(--eam-sys-on-error-container) !important;
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoggedInUserMenu {
  private readonly authService = inject(AuthService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly usersRepository = inject(UsersRepository);

  protected readonly user = this.authService.user;
  protected readonly placeholder = computed(
    () =>
      ({
        firstName: this.user()?.name || 'Unknown',
        lastName: '',
        email: this.user()?.email || 'unknown',
      }) satisfies PersonAvatarModel
  );
  protected readonly person = injectQuery(() => ({
    ...this.usersRepository.user(),
    enabled: !!this.user(),
  }));

  onSignIn() {
    this.authService.signIn();
  }

  onSignOut() {
    this.confirmationService
      .open({
        title: 'Sign Out',
        message: 'Are you sure you want to sign out?',
      })
      .pipe(truthy())
      .subscribe(() => this.authService.signOut());
  }
}
