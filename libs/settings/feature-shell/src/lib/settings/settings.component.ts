import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AuthFacade } from '@eam-js/auth/data-access';

@Component({
  selector: 'settings',
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  user$ = this.authFacade.user$;

  constructor(private readonly authFacade: AuthFacade) {}
}
