import { computed, inject, Service, signal } from '@angular/core';
import { Logger } from '@vuestra/core/logging';
import { OAuthService } from 'angular-oauth2-oidc';
import { filter } from 'rxjs';
import { loginOptions } from './login-options';

/**
 * TODO(Marc): what to do with this?!
 */
export interface UserDto {
  id: string;
  name: string;
  fullName?: string;
  location?: string;
  avatar?: string;
  email?: string;
  email_verified?: boolean;
  family_name?: string;
  given_name?: string;
  preferred_username?: string;
  sub?: string;
}

@Service()
export class AuthService {
  private readonly logger = inject(Logger);
  private readonly oAuthService = inject(OAuthService);

  private readonly _isAuthenticated = signal(false);

  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  readonly user = computed(() =>
    this.isAuthenticated() ? this.createUser() : null
  );
  readonly canActivateProtectedRoutes = computed(() => this.isAuthenticated());

  constructor() {
    this.oAuthService.events.subscribe(() =>
      this._isAuthenticated.set(this.oAuthService.hasValidAccessToken())
    );

    this.oAuthService.events
      .pipe(filter(e => ['token_received'].includes(e.type)))
      .subscribe(() => this.oAuthService.loadUserProfile());

    this.oAuthService.events
      .pipe(filter(e => ['code_error'].includes(e.type)))
      .subscribe(() => this.signOut());

    this.oAuthService.setupAutomaticSilentRefresh();
    this._isAuthenticated.set(this.oAuthService.hasValidAccessToken());
  }

  async runInitialLoginSequence(forceLogin = false): Promise<boolean> {
    try {
      const options = loginOptions(window.location.search);
      const result = forceLogin
        ? await this.oAuthService.loadDiscoveryDocumentAndLogin(options)
        : await this.oAuthService.loadDiscoveryDocumentAndTryLogin(options);

      if (forceLogin && !result) {
        // A redirect to the identity provider was initiated. Return a
        // never-resolving promise to keep APP_INITIALIZER pending until the
        // browser navigates away, preventing a flash of the app shell.
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        return new Promise<boolean>(() => {});
      }

      return result;
    } catch (e) {
      this.logger.error('Error during authentication', e);
      return false;
    }
  }

  private createUser(): UserDto | null {
    const claims = this.oAuthService.getIdentityClaims();
    return claims
      ? {
          id: claims['sub'],
          name: claims['name'],
          fullName: `${claims['given_name']} ${claims['family_name']}`,
          email: claims['email'],
          email_verified: claims['email_verified'],
          family_name: claims['family_name'],
          given_name: claims['given_name'],
          preferred_username: claims['preferred_username'],
        }
      : null;
  }

  signIn() {
    this.oAuthService.initLoginFlow();
  }

  signOut(redirectToSignIn = false) {
    this.oAuthService.logOut();
    if (redirectToSignIn) {
      this.runInitialLoginSequence(true);
    }
  }
}
