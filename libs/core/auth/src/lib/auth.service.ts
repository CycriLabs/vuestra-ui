import { computed, inject, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Logger } from '@vuestra/core/logging';
import {
  OAuthInfoEvent,
  OAuthService,
  OAuthStorage,
} from 'angular-oauth2-oidc';
import { filter, fromEvent, merge, Subject } from 'rxjs';
import {
  LoginAnswer,
  loginOptions,
  QUIET_CHECK,
  readLoginAnswer,
  urlAfterFailedLogin,
} from './login-options';
import { SignedInMarker } from './signed-in-marker';

/** Session storage entry of a tab that has done its quiet check. */
const SESSION_CHECKED = 'session_checked';
const REQUESTED_ROUTE = 'requested_route';

/** Waiting times before a failed renewal is tried again, at most ten times. */
const RETRY_DELAYS_MS = [5, 10, 20, 40, 60, 60, 60, 60, 60, 60].map(
  seconds => seconds * 1000
);
/** A token that expires within this time may not reach the backend in time. */
const EXPIRY_MARGIN_MS = 5000;
/** How long a sign-out waits for an answer of the identity provider. */
const SIGN_OUT_TIMEOUT_MS = 5000;

/**
 * Whether the identity provider refused a renewal, so that the session has
 * ended. Timeouts and rate limits say nothing about the session.
 */
function isRefusal(error: unknown): boolean {
  const status = (error as { status?: number } | null)?.status ?? 0;
  return status >= 400 && status < 500 && status !== 408 && status !== 429;
}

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
  private readonly marker = inject(SignedInMarker);

  private readonly _isAuthenticated = signal(false);
  private readonly _signInFailed = signal(false);
  private readonly _sessionEnded = signal(false);
  private readonly _signOutIncomplete = signal(false);
  private readonly _signedOut = new Subject<void>();

  /** Whether the first page opens; the user sees nothing before that. */
  private started = false;
  private renewal?: Promise<void>;
  private retries = 0;
  private retryTimer?: ReturnType<typeof setTimeout>;
  /** The ID token of a sign-out that is not complete, never in a storage. */
  private signOutIdToken: string | null = null;

  /** Stays `true` after the session has ended, so that the page stays open. */
  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  /** Whether the sign-in that led to this page failed. */
  readonly signInFailed = this._signInFailed.asReadonly();
  /** Whether the session ended while the page was open. */
  readonly sessionEnded = this._sessionEnded.asReadonly();
  /** Whether the user signed out here, but the session could not be ended. */
  readonly signOutIncomplete = this._signOutIncomplete.asReadonly();
  /**
   * The tokens of this tab are gone without a redirect, because the user signed
   * out in another tab or the identity provider did not answer. The app has to
   * remove the data of the user.
   */
  readonly signedOut = this._signedOut.asObservable();
  readonly user = computed(() =>
    this.isAuthenticated() ? this.createUser() : null
  );
  readonly canActivateProtectedRoutes = computed(
    () => this.isAuthenticated() && !this.sessionEnded()
  );

  constructor() {
    this.oAuthService.events.subscribe(() => this.updateAuthenticated());

    this.oAuthService.events
      .pipe(filter(e => ['token_received'].includes(e.type)))
      .subscribe(() => this.oAuthService.loadUserProfile());

    // The library has its own renewal, but it does not try again
    this.oAuthService.events
      .pipe(
        filter(e => e.type === 'token_expires'),
        filter(e => (e as OAuthInfoEvent).info === 'access_token'),
        filter(() => this.started)
      )
      .subscribe(() => void this.renewToken());

    this.followOtherTabs();
    this.updateAuthenticated();
  }

  /**
   * Signs in with the answer of the identity provider, or starts a login with
   * `forceLogin`. After a failed login it does nothing: a login that is refused
   * at once would otherwise repeat forever, so the next one waits for the user.
   *
   * @param requestedUrl The page to open after the login, if it is not the
   * current one
   */
  async runInitialLoginSequence(
    forceLogin = false,
    requestedUrl?: string
  ): Promise<boolean> {
    if (this.signInFailed()) {
      return false;
    }

    const answer = this.readOwnAnswer();
    if (!answer && !this.marker.isSet()) {
      // signed out in another tab while this one was closed or discarded
      this.discardTokens();
    }

    try {
      await this.oAuthService.loadDiscoveryDocumentAndTryLogin(
        loginOptions(window.location.search)
      );
      if (answer?.quiet && this.marker.isSignedOut()) {
        // the user signed out in another tab during the quiet check
        this.discardTokens();
      } else if (answer) {
        this.marker.set();
      } else if (this.isTokenDue()) {
        await this.renewToken();
      }
    } catch (e) {
      if (answer) {
        this.onLoginFailed(answer);
      }
      if (!answer?.quiet) {
        this.logger.error('Error during authentication', e);
      }
      this.start();
      return false;
    }

    if (forceLogin && !this.hasValidTokens()) {
      if (requestedUrl) {
        this.storage.setItem(REQUESTED_ROUTE, requestedUrl);
      }
      this.startLogin();
      return this.untilRedirect();
    }
    this.start();
    return true;
  }

  /**
   * Asks the identity provider without a form whether there is a session, with
   * a redirect of the whole page. It does so only once per tab, and only if
   * somebody has signed in in this browser before.
   */
  async checkSession(): Promise<void> {
    if (
      this.isAuthenticated() ||
      this.signInFailed() ||
      !this.marker.isSet() ||
      this.storage.getItem(SESSION_CHECKED) ||
      !this.oAuthService.discoveryDocumentLoaded
    ) {
      return;
    }
    // before the redirect, so that no answer can lead to a second check
    this.storage.setItem(SESSION_CHECKED, 'true');
    this.rememberCurrentPage();
    this.oAuthService.initLoginFlow(QUIET_CHECK, { prompt: 'none' });
    return this.untilRedirect();
  }

  /** Whether the access token is too old for a request to the backend. */
  isTokenExpired(): boolean {
    return (
      this.canRenew() &&
      Date.now() >
        this.oAuthService.getAccessTokenExpiration() - EXPIRY_MARGIN_MS
    );
  }

  isIdentityProvider(url: string): boolean {
    return url.startsWith(this.oAuthService.issuer ?? '');
  }

  /**
   * Gets a new access token. Never rejects: if the identity provider refuses
   * it, the session has ended; if it does not answer, it is asked again.
   */
  renewToken(): Promise<void> {
    return (this.renewal ??= this.requestToken().finally(
      () => (this.renewal = undefined)
    ));
  }

  private async requestToken(): Promise<void> {
    clearTimeout(this.retryTimer);
    try {
      if (!this.oAuthService.discoveryDocumentLoaded) {
        await this.oAuthService.loadDiscoveryDocument();
      }
    } catch {
      this.retryLater();
      return;
    }
    if (!this.canRenew()) {
      return;
    }
    try {
      await this.oAuthService.refreshToken();
      this.retries = 0;
      // the answer may arrive after the user signed out in another tab
      this.leaveIfSignedOut();
    } catch (e) {
      if (!this.canRenew()) {
        return;
      }
      if (isRefusal(e)) {
        this.endSession();
      } else {
        this.retryLater();
      }
    }
  }

  /** Later occasions, e.g. the next request, renew the token as well. */
  private retryLater() {
    clearTimeout(this.retryTimer);
    const delay = RETRY_DELAYS_MS[this.retries];
    if (delay && this.canRenew()) {
      this.retries++;
      this.retryTimer = setTimeout(() => void this.renewToken(), delay);
    }
  }

  private endSession() {
    if (this.started && this.isAuthenticated()) {
      // the page keeps its user, whose claims go away with the tokens
      this.user();
      this._sessionEnded.set(true);
    }
    this.discardTokens();
  }

  private canRenew(): boolean {
    return !!this.oAuthService.getRefreshToken();
  }

  /** Whether the access token has expired or is about to. */
  private isTokenDue(): boolean {
    const storedAt = Number(this.storage.getItem('access_token_stored_at'));
    const lifetime = this.oAuthService.getAccessTokenExpiration() - storedAt;
    return (
      this.canRenew() &&
      Date.now() >=
        storedAt + lifetime * (this.oAuthService.timeoutFactor ?? 0.75)
    );
  }

  private hasValidTokens(): boolean {
    return (
      this.oAuthService.hasValidIdToken() &&
      this.oAuthService.hasValidAccessToken()
    );
  }

  /** An open page keeps its user until the session is known to have ended. */
  private updateAuthenticated() {
    this._isAuthenticated.update(
      current =>
        this.sessionEnded() ||
        this.oAuthService.hasValidAccessToken() ||
        (current && this.canRenew())
    );
  }

  private start() {
    if (!this.started) {
      this.started = true;
      if (this.isTokenDue()) {
        void this.renewToken();
      }
    }
  }

  /** Browsers report a sign-out to all other tabs, but not to frozen ones. */
  private followOtherTabs() {
    fromEvent(window, 'storage')
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.leaveIfSignedOut();
        if (this.marker.isSet()) {
          // somebody has signed in again in another tab
          this._signOutIncomplete.set(false);
        }
      });

    merge(
      fromEvent(document, 'visibilitychange').pipe(
        filter(() => document.visibilityState === 'visible')
      ),
      fromEvent(window, 'pageshow'),
      fromEvent(window, 'online')
    )
      .pipe(
        takeUntilDestroyed(),
        filter(() => this.started)
      )
      .subscribe(() => {
        this.leaveIfSignedOut();
        this.retries = 0;
        if (this.isTokenDue()) {
          void this.renewToken();
        }
      });
  }

  private leaveIfSignedOut() {
    if (this.started && this.isAuthenticated() && !this.marker.isSet()) {
      this._sessionEnded.set(false);
      this.discardTokens();
      this._signedOut.next();
    }
  }

  /** Removes the tokens of this tab and keeps the session. */
  private discardTokens() {
    clearTimeout(this.retryTimer);
    this.oAuthService.logOut(true);
  }

  /** Only the answer to the login started last in this tab counts. */
  private readOwnAnswer(): LoginAnswer | null {
    const answer = readLoginAnswer(
      window.location.search,
      this.oAuthService.nonceStateSeparator
    );
    return answer?.nonce && answer.nonce === this.storage.getItem('nonce')
      ? answer
      : null;
  }

  private onLoginFailed({ quiet }: LoginAnswer) {
    window.history.replaceState(
      null,
      '',
      urlAfterFailedLogin(
        window.location,
        this.storage.getItem(REQUESTED_ROUTE)
      )
    );
    // without a session, the answer to a quiet check is always an error
    this._signInFailed.set(!quiet && !this.oAuthService.hasValidAccessToken());
  }

  private rememberCurrentPage() {
    const { pathname, search, hash } = window.location;
    this.storage.setItem(REQUESTED_ROUTE, pathname + search + hash);
  }

  /**
   * Never resolves. It keeps the initializer or the navigation pending until
   * the browser leaves the page, and prevents a flash of the app shell.
   */
  private untilRedirect(): Promise<never> {
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    return new Promise<never>(() => {});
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
    if (this.sessionEnded()) {
      this.rememberCurrentPage();
    }
    this.startLogin();
  }

  /**
   * After a sign-out, the identity provider has to ask for the password, until
   * somebody has signed in.
   */
  private startLogin() {
    this.oAuthService.initLoginFlow(
      '',
      this.marker.isSignedOut() ? { prompt: 'login' } : {}
    );
  }

  /**
   * Signs out all tabs and ends the session. If the identity provider does not
   * answer, the app stays open and `signOutIncomplete` is set.
   */
  async signOut(redirectToSignIn = false): Promise<void> {
    this.marker.setSignedOut();
    this._sessionEnded.set(false);
    // read now: this tab may lose its tokens while it waits for the answer
    this.signOutIdToken = this.oAuthService.getIdToken();

    if (!(await this.completeSignOut())) {
      this.discardTokens();
      this._signOutIncomplete.set(true);
      this._signedOut.next();
      return;
    }
    if (redirectToSignIn) {
      this.runInitialLoginSequence(true);
    }
  }

  /**
   * Leaves the app to end the session at the identity provider, if that
   * answers. Otherwise it returns `false` and the app stays open.
   */
  async completeSignOut(): Promise<boolean> {
    try {
      await this.reachIdentityProvider();
    } catch (e) {
      this.logger.error('Could not end the session', e);
      return false;
    }
    this.oAuthService.logOut(
      // the identity provider needs one of both to return to the app
      this.signOutIdToken
        ? { id_token_hint: this.signOutIdToken }
        : { client_id: this.oAuthService.clientId }
    );
    return true;
  }

  /** Rejects if the identity provider does not answer in time. */
  private async reachIdentityProvider(): Promise<void> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new Error('The identity provider does not answer')),
        SIGN_OUT_TIMEOUT_MS
      );
    });
    try {
      await Promise.race([this.oAuthService.loadDiscoveryDocument(), timeout]);
    } finally {
      clearTimeout(timer);
    }
  }
}
