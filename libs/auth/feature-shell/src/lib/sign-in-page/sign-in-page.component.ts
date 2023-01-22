import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SignInData } from '@eam-js/auth/api';
import { AuthFacade } from '@eam-js/auth/data-access';
import { SignInFormModule } from '@eam-js/auth/ui';

@Component({
  standalone: true,
  imports: [CommonModule, SignInFormModule],
  selector: 'sign-in-page',
  templateUrl: './sign-in-page.component.html',
  styleUrls: ['./sign-in-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'p-3' },
})
export class SignInPageComponent {
  loading$ = this.authFacade.loading$;
  error$ = this.authFacade.error$;

  constructor(private readonly authFacade: AuthFacade) {}

  onSignIn($event: SignInData) {
    this.authFacade.signIn($event);
  }

  get keepToken() {
    return this.authFacade.authConfig.keepToken;
  }
}
