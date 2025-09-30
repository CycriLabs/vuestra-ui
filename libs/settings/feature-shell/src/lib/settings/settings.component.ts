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
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  private readonly authService = inject(AuthService);

  readonly title = inject(ROUTE_TITLE);

  readonly user = this.authService.user;
}
