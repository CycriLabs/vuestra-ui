import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink, RouterOutlet } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { ROUTE_TITLE } from '@eam-js/core';
import { AuthService } from '@eam-js/core/auth';
import { UserAvatarInfoComponent } from '@eam-js/users/ui';
import { SettingsMenuComponent } from './settings-menu/settings-menu.component';

@Component({
  selector: 'settings',
  imports: [
    RouterLink,
    RouterOutlet,
    MatButtonModule,
    BreadcrumbComponent,
    HeadingModule,
    UserAvatarInfoComponent,
    SettingsMenuComponent,
  ],
  template: `
    <eamx-heading>
      <eamx-heading-title>{{ title() || 'Settings' }}</eamx-heading-title>
      <eamx-breadcrumb />
      <eamx-heading-actions>
        <a mat-stroked-button [routerLink]="['/users/profiles']">
          Go to your personal profile
        </a>
      </eamx-heading-actions>
    </eamx-heading>

    <div class="p-3">
      <user-avatar-info class="d-block p-3" [user]="user()!" />

      <div class="grid">
        <div class="col-fixed" [style.width.px]="300">
          <settings-menu />
        </div>

        <div class="col">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  private readonly authService = inject(AuthService);

  readonly title = inject(ROUTE_TITLE);

  readonly user = this.authService.user;
}
