import { Component, computed, inject, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tooltip } from '@vuestra/components/tooltip';
import { AuthService } from '@vuestra/core/auth';
import { injectQuery } from '@vuestra/core/http';
import { PersonAvatar, PersonAvatarModel } from '@vuestra/persons/shared';
import { UsersRepository } from '@vuestra/users/data-access';
import { truthy } from '@vuestra/utilities/rxjs';

@Component({
  selector: 'logged-in-user-menu',
  imports: [
    RouterLink,
    Button,
    Icon,
    MenuImports,
    SkeletonComponent,
    Tooltip,
    PersonAvatar,
  ],
  template: `
    @if (user()) {
      @if (person.isSuccess()) {
        <person-avatar
          class="cursor-pointer"
          [person]="person.data()"
          [vxMenuTrigger]="menu"
        />
      } @else if (person.isError()) {
        <person-avatar
          class="logged-in-user-warn cursor-pointer"
          vxTooltip="No person profile found for this user"
          [person]="placeholder()"
          [vxMenuTrigger]="menu"
        />
      } @else if (person.isLoading()) {
        <vx-skeleton size="28px" type="circle" />
      }
    } @else {
      <button aria-label="Sign in" variant="none" vxButton (click)="onSignIn()">
        <vx-icon>lock</vx-icon>
      </button>
    }

    <vx-menu #menu="ngMenu">
      <div routerLink="users/profiles" value="profile" vxMenuItem>
        <vx-icon size="s">account_circle</vx-icon>
        Profile
      </div>

      <vx-menu-separator />

      <div routerLink="profile/settings" value="settings" vxMenuItem>
        <vx-icon size="s">settings</vx-icon>
        Settings
      </div>

      <vx-menu-separator />

      <button value="signOut" vxMenuItem (click)="onSignOut()">
        <vx-icon size="s">exit_to_app</vx-icon>
        Sign out
      </button>
    </vx-menu>
  `,
  styles: [
    `
      .logged-in-user-warn .vx-avatar .avatar {
        background-color: color-mix(
          in srgb,
          var(--destructive-50) 60%,
          transparent
        ) !important;
        color: var(--destructive-900) !important;
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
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
