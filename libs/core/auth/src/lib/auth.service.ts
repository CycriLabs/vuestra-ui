import { computed, inject, Service, signal } from '@angular/core';
import { Logger } from '@vuestra/core/logging';
import {
  OAuthErrorEvent,
  OAuthService,
  OAuthStorage,
} from 'angular-oauth2-oidc';
import { filter } from 'rxjs';
import { loginOptions, urlAfterFailedLogin } from './login-options';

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
  private readonly storage = inject(OAuthStorage);

  private readonly _isAuthenticated = signal(false);
  private readonly _signInFailed = signal(false);

  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  /** Whether the sign-in that led to this page failed. */
  readonly signInFailed = this._signInFailed.asReadonly();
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
      .pipe(
        filter(e => e instanceof OAuthErrorEvent),
        filter(e => e.type === 'code_error')
      )
      .subscribe(e => this.onLoginError(e));

    this.oAuthService.setupAutomaticSilentRefresh();
    this._isAuthenticated.set(this.oAuthService.hasValidAccessToken());
  }

  /**
   * Signs in with the answer of the identity provider, or starts a login with
   * `forceLogin`. After a failed login it does nothing: a login that is refused
   * at once would otherwise repeat forever, so the next one waits for the user.
   */
  async runInitialLoginSequence(forceLogin = false): Promise<boolean> {
    if (this.signInFailed()) {
      return false;
    }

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

  /** Only the answer to the login started last in this browser counts. */
  private onLoginError({ params }: OAuthErrorEvent) {
    const state = (params as { state?: string }).state;
    const nonce = state?.split(this.oAuthService.nonceStateSeparator ?? ';')[0];
    if (!nonce || nonce !== this.storage.getItem('nonce')) {
      return;
    }

    window.history.replaceState(
      null,
      '',
      urlAfterFailedLogin(
        window.location,
        this.storage.getItem('requested_route')
      )
    );
    this._signInFailed.set(!this.oAuthService.hasValidAccessToken());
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
