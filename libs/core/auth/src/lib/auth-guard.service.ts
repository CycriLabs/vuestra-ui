import { inject, Service } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

@Service()
export class AuthGuard implements CanActivate {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  /**
   * Sends anonymous users to the identity provider. The navigation has to wait
   * for that: cancelling it resets the URL, and the user would no longer return
   * to the requested page. If the login can't be started, the start page opens.
   */
  async canActivate(): Promise<boolean | UrlTree> {
    return (
      this.authService.canActivateProtectedRoutes() ||
      (await this.authService.runInitialLoginSequence(true)) ||
      this.router.parseUrl('/')
    );
  }
}
