import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AuthFacade } from '@eam-js/auth/data-access';

@Component({
  selector: 'profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  user$ = this.authFacade.user$;

  constructor(private readonly authFacade: AuthFacade) {}
}
