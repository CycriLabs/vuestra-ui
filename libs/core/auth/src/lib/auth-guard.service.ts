import { inject, Service } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { AuthService } from './auth.service';

@Service()
export class AuthGuard implements CanActivate {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  /**
   * Sends anonymous users to the identity provider. The navigation has to wait
   * for that: cancelling it resets the URL, and the user would no longer return
   * to the requested page. If the login can't be started, the start page opens,
   * or the current page stays if its session has ended.
   */
  async canActivate(
    _route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean | UrlTree> {
    // while the app is open, the URL is still the one of the previous page
    const requestedUrl = this.router.navigated ? state.url : undefined;
    return (
      this.authService.canActivateProtectedRoutes() ||
      (await this.authService.runInitialLoginSequence(true, requestedUrl)) ||
      (!this.authService.sessionEnded() && this.router.parseUrl('/'))
    );
  }
}
