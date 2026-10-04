import { Component, computed, inject, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { Tooltip } from '@eam-js/components/tooltip';
import { AuthService } from '@eam-js/core/auth';
import { injectQuery } from '@eam-js/core/http';
import { PersonAvatar, PersonAvatarModel } from '@eam-js/persons/shared';
import { UsersRepository } from '@eam-js/users/data-access';
import { truthy } from '@eam-js/utilities/rxjs';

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
          [eamxMenuTrigger]="menu"
          [person]="person.data()"
        />
      } @else if (person.isError()) {
        <person-avatar
          class="logged-in-user-warn cursor-pointer"
          eamxTooltip="No person profile found for this user"
          [eamxMenuTrigger]="menu"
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

    <eamx-menu #menu="ngMenu">
      <div eamxMenuItem routerLink="users/profiles" value="profile">
        <eamx-icon size="s">account_circle</eamx-icon>
        Profile
      </div>

      <eamx-menu-separator />

      <div eamxMenuItem routerLink="profile/settings" value="settings">
        <eamx-icon size="s">settings</eamx-icon>
        Settings
      </div>

      <eamx-menu-separator />

      <button eamxMenuItem value="signOut" (click)="onSignOut()">
        <eamx-icon size="s">exit_to_app</eamx-icon>
        Sign out
      </button>
    </eamx-menu>
  `,
  styles: [
    `
      .logged-in-user-warn .eamx-avatar .avatar {
        background-color: color-mix(
          in srgb,
          var(--eamx-error-container) 60%,
          transparent
        ) !important;
        color: var(--eamx-on-error-container) !important;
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
