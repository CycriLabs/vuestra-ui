import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { AuthService } from '@eam-js/core/auth';
import { UserAvatarInfoComponent } from '@eam-js/users/ui';
import { SettingsMenuComponent } from './settings-menu/settings-menu.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    BreadcrumbComponent,
    HeadingModule,
    UserAvatarInfoComponent,
    SettingsMenuComponent,
  ],
  selector: 'settings',
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  readonly #authService = inject(AuthService);

  user = this.#authService.user;
}
