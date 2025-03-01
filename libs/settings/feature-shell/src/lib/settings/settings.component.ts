import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink, RouterOutlet } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { CoreFacade } from '@eam-js/core';
import { AuthService } from '@eam-js/core/auth';
import { UserAvatarInfoComponent } from '@eam-js/users/ui';
import { SettingsMenuComponent } from './settings-menu/settings-menu.component';

@Component({
  imports: [
    RouterLink,
    RouterOutlet,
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
  readonly #coreFacade = inject(CoreFacade);

  user = this.#authService.user;
  title = toSignal(this.#coreFacade.selectTitle());
}
