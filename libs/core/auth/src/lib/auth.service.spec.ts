import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Logger } from '@vuestra/core/logging';
import {
  AuthConfig,
  OAuthService,
  provideOAuthClient,
} from 'angular-oauth2-oidc';
import { createAuthConfig } from './auth-config-creator';
import { AuthService } from './auth.service';

const MARKER = 'vuestra.signed-in';
const ISSUER = 'https://iam.example.com/realms/demo';

/** Runs with the real login library, so that it is known to keep the URL. */
describe('AuthService', () => {
  const logger = { error: vi.fn() };

  function setup(url: string) {
    window.history.replaceState(null, '', url);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideOAuthClient(),
        {
          provide: AuthConfig,
          useValue: createAuthConfig({
            iamServer: 'https://iam.example.com',
            realm: 'demo',
            clientId: 'demo-ui',
          }),
        },
        { provide: Logger, useValue: logger },
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const service = TestBed.inject(AuthService);
    return { http, service, oAuth: TestBed.inject(OAuthService) };
  }

  /** Answers the requests of the library for its configuration. */
  async function discover(http: HttpTestingController) {
    http.expectOne(`${ISSUER}/.well-known/openid-configuration`).flush({
      issuer: ISSUER,
      authorization_endpoint: `${ISSUER}/auth`,
      token_endpoint: `${ISSUER}/token`,
      jwks_uri: `${ISSUER}/certs`,
    });
    http.expectOne(`${ISSUER}/certs`).flush({ keys: [] });
    await new Promise(resolve => setTimeout(resolve));
  }

  const currentUrl = () => window.location.pathname + window.location.search;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    logger.error.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it.each([
    '/projects/issues?state=s1',
    '/projects/issues?priority=HIGH&state=s1,s2&type=BUG&page=2',
    '/finances/earnings?scope=OWNED&view=month',
    '/page?code=c1',
  ])('keeps the query parameters of %s', async url => {
    const { http, service } = setup(url);

    const result = service.runInitialLoginSequence();
    await discover(http);

    expect(await result).toBe(true);
    expect(currentUrl()).toBe(url);
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('remembers the requested page with its parameters for a login', async () => {
    const url = '/projects/issues?state=s1&priority=HIGH';
    const { http, service, oAuth } = setup(url);
    const redirect = vi
      .spyOn(oAuth, 'initLoginFlow')
      .mockImplementation(() => undefined);

    void service.runInitialLoginSequence(true);
    await discover(http);

    expect(redirect).toHaveBeenCalled();
    expect(sessionStorage.getItem('requested_route')).toBe(url);
  });

  it('exchanges the code of a login and opens the requested page', async () => {
    const { http, service } = setup('/projects/issues?state=n1&code=c1');
    const requested = '/projects/issues?state=s1&priority=HIGH';
    sessionStorage.setItem('nonce', 'n1');
    sessionStorage.setItem('PKCE_verifier', 'v1');
    sessionStorage.setItem('requested_route', requested);

    const result = service.runInitialLoginSequence();
    await discover(http);
    const token = http.expectOne(`${ISSUER}/token`);
    expect(token.request.body.toString()).toContain('code=c1');
    token.flush({ access_token: 'a1', token_type: 'Bearer', expires_in: 300 });

    await result;
    expect(currentUrl()).toBe(requested);
    expect(localStorage.getItem(MARKER)).toBe('true');
  });

  it('waits for the user if the code cannot be exchanged', async () => {
    const requested = '/projects/issues?state=s1';
    const { http, service, oAuth } = setup(
      '/projects/issues?state=n1&iss=i1&code=c1'
    );
    const redirect = vi
      .spyOn(oAuth, 'initLoginFlow')
      .mockImplementation(() => undefined);
    sessionStorage.setItem('nonce', 'n1');
    sessionStorage.setItem('requested_route', requested);

    const result = service.runInitialLoginSequence();
    await discover(http);
    http.expectOne(`${ISSUER}/token`).error(new ProgressEvent('error'));

    expect(await result).toBe(false);
    expect(service.signInFailed()).toBe(true);
    expect(currentUrl()).toBe(requested);
    // the identity provider has a session: another login would come back at once
    expect(await service.runInitialLoginSequence(true)).toBe(false);
    expect(redirect).not.toHaveBeenCalled();
  });

  it('rejects the answer of a login it did not start', async () => {
    const { http, service } = setup('/home?state=other&code=c1');
    sessionStorage.setItem('nonce', 'n1');

    const result = service.runInitialLoginSequence();
    await discover(http);

    expect(await result).toBe(false);
    expect(currentUrl()).toBe('/home');
    http.expectNone(`${ISSUER}/token`);
  });

  describe('when a sign-in fails', () => {
    const requested = '/projects/issues?state=s1&priority=HIGH';

    function storeAccessToken() {
      localStorage.setItem(MARKER, 'true');
      sessionStorage.setItem('access_token', 'a1');
      sessionStorage.setItem('expires_at', `${Date.now() + 3_600_000}`);
    }

    /** Opens the page with the answer to a sign-in with the nonce `n1`. */
    async function answer(
      params: Record<string, string>,
      { page = '/home', forceLogin = false } = {}
    ) {
      sessionStorage.setItem('nonce', 'n1');
      const query = new URLSearchParams({ error: 'access_denied', ...params });
      const context = setup(`${page}?${query}`);
      const signOut = vi
        .spyOn(context.oAuth, 'logOut')
        .mockImplementation(() => undefined);
      const redirect = vi
        .spyOn(context.oAuth, 'initLoginFlow')
        .mockImplementation(() => undefined);

      const result = context.service.runInitialLoginSequence(forceLogin);
      await discover(context.http);
      return { ...context, result: await result, signOut, redirect };
    }

    it.each([
      ['no', {}],
      ['an unknown', { state: 'other' }],
      ['the right', { state: 'n1' }],
    ])('keeps the session (%s state)', async (_, params) => {
      storeAccessToken();

      const { service, signOut } = await answer(params);

      expect(signOut).not.toHaveBeenCalled();
      expect(service.isAuthenticated()).toBe(true);
      expect(service.signInFailed()).toBe(false);
    });

    it.each([
      ['no', {}],
      ['an unknown', { state: 'other' }],
      ['an empty', { state: '' }],
    ])('ignores an answer with %s state', async (_, params) => {
      const { service, redirect } = await answer(params);

      expect(service.signInFailed()).toBe(false);

      // a protected page still starts a sign-in
      void service.runInitialLoginSequence(true);
      await discover(TestBed.inject(HttpTestingController));
      expect(redirect).toHaveBeenCalledOnce();
    });

    it('reports it', async () => {
      const { result, service, signOut } = await answer({ state: 'n1' });

      expect(result).toBe(false);
      expect(signOut).not.toHaveBeenCalled();
      expect(service.signInFailed()).toBe(true);
      expect(logger.error).toHaveBeenCalled();
    });

    it.each([false, true])(
      'waits for the user before the next one (forceLogin: %s)',
      async forceLogin => {
        const { service, redirect } = await answer(
          { state: 'n1' },
          { forceLogin }
        );

        // as the guard of a protected page does
        expect(await service.runInitialLoginSequence(true)).toBe(false);
        expect(redirect).not.toHaveBeenCalled();

        service.signIn();
        expect(redirect).toHaveBeenCalledOnce();
      }
    );

    it('restores the address of the requested page', async () => {
      sessionStorage.setItem('requested_route', requested);

      await answer(
        { state: 'n1', error_description: 'd1', iss: 'i1' },
        { page: '/projects/issues' }
      );

      expect(currentUrl()).toBe(requested);
      expect(sessionStorage.getItem('requested_route')).toBe(requested);
    });

    it('removes the answer from the address of another page', async () => {
      sessionStorage.setItem('requested_route', requested);

      await answer({
        state: 'n1',
        error_description: 'd1',
        iss: 'i1',
        page: '2',
      });

      expect(currentUrl()).toBe('/home?page=2');
    });
  });

  describe('with a session', () => {
    const MINUTE = 60_000;

    /** Tokens as the library stores them, with a lifetime of five minutes. */
    function storeTokens(age = 0) {
      const storedAt = Date.now() - age;
      sessionStorage.setItem('access_token', 'a1');
      sessionStorage.setItem('access_token_stored_at', `${storedAt}`);
      sessionStorage.setItem('expires_at', `${storedAt + 5 * MINUTE}`);
      sessionStorage.setItem('refresh_token', 'r1');
      sessionStorage.setItem('id_token', 'i1');
      sessionStorage.setItem(
        'id_token_claims_obj',
        JSON.stringify({ sub: 'u1', name: 'Alice Example' })
      );
      localStorage.setItem(MARKER, 'true');
    }

    async function open(url = '/projects/issues?state=s1') {
      const context = setup(url);
      const redirect = vi
        .spyOn(context.oAuth, 'initLoginFlow')
        .mockImplementation(() => undefined);
      vi.spyOn(context.oAuth, 'loadUserProfile').mockResolvedValue({});
      const signedOut = vi.fn();
      context.service.signedOut.subscribe(signedOut);
      const result = context.service.runInitialLoginSequence();
      await discover(context.http);
      return { ...context, result, redirect, signedOut };
    }

    /** A hidden tab whose timers did not run, or the time after standby. */
    function becomeVisibleAfter(ms: number) {
      const now = Date.now() + ms;
      if (!vi.isFakeTimers()) {
        vi.useFakeTimers({ toFake: ['Date'] });
      }
      vi.setSystemTime(now);
      document.dispatchEvent(new Event('visibilitychange'));
    }

    const settle = () => new Promise(resolve => setTimeout(resolve));
    const renewed = {
      access_token: 'a2',
      refresh_token: 'r2',
      token_type: 'Bearer',
      expires_in: 300,
    };
    const refused = { status: 400, statusText: 'Bad Request' };

    afterEach(() => vi.restoreAllMocks());

    it('renews an old token before the page opens', async () => {
      storeTokens(20 * MINUTE);
      const { http, service, result } = await open();

      http.expectOne(`${ISSUER}/token`).flush(renewed);

      await result;
      expect(service.isAuthenticated()).toBe(true);
      expect(sessionStorage.getItem('access_token')).toBe('a2');
    });

    it('opens without a message if the session ended before', async () => {
      storeTokens(20 * MINUTE);
      const { http, service, result } = await open();

      http.expectOne(`${ISSUER}/token`).flush({}, refused);

      await result;
      expect(service.isAuthenticated()).toBe(false);
      expect(service.sessionEnded()).toBe(false);
      expect(sessionStorage.getItem('refresh_token')).toBeNull();
    });

    it('renews the token once when the tab becomes visible', async () => {
      storeTokens();
      const { http, service, result } = await open();
      await result;

      document.dispatchEvent(new Event('visibilitychange'));
      http.expectNone(`${ISSUER}/token`);

      becomeVisibleAfter(20 * MINUTE);
      window.dispatchEvent(new Event('online'));
      await settle();
      http.expectOne(`${ISSUER}/token`).flush(renewed);

      await settle();
      expect(service.isAuthenticated()).toBe(true);
      expect(service.isTokenExpired()).toBe(false);
    });

    it('keeps the page and its user when the session has ended', async () => {
      storeTokens();
      const { http, service, result, redirect } = await open();
      await result;

      becomeVisibleAfter(20 * MINUTE);
      await settle();
      http.expectOne(`${ISSUER}/token`).flush({}, refused);
      await settle();

      expect(service.sessionEnded()).toBe(true);
      expect(service.isAuthenticated()).toBe(true);
      expect(service.user()?.name).toBe('Alice Example');
      expect(service.canActivateProtectedRoutes()).toBe(false);
      expect(sessionStorage.getItem('access_token')).toBeNull();
      expect(redirect).not.toHaveBeenCalled();
    });

    it('returns to the current page after the session has ended', async () => {
      storeTokens();
      const { http, service, result, redirect } = await open();
      await result;
      becomeVisibleAfter(20 * MINUTE);
      await settle();
      http.expectOne(`${ISSUER}/token`).flush({}, refused);
      await settle();
      window.history.replaceState(null, '', '/notes?tag=t1');

      service.signIn();

      expect(redirect).toHaveBeenCalledOnce();
      expect(sessionStorage.getItem('requested_route')).toBe('/notes?tag=t1');
    });

    it.each([0, 429, 503])(
      'tries again without a message after status %s',
      async status => {
        storeTokens();
        const { http, service, result } = await open();
        await result;
        vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });

        becomeVisibleAfter(20 * MINUTE);
        await vi.advanceTimersByTimeAsync(0);
        const request = http.expectOne(`${ISSUER}/token`);
        if (status) {
          request.flush({}, { status, statusText: 'Error' });
        } else {
          request.error(new ProgressEvent('error'));
        }
        await vi.advanceTimersByTimeAsync(4_000);
        expect(service.sessionEnded()).toBe(false);
        expect(service.isAuthenticated()).toBe(true);
        http.expectNone(`${ISSUER}/token`);

        await vi.advanceTimersByTimeAsync(1_000);
        http.expectOne(`${ISSUER}/token`).flush(renewed);
        await vi.advanceTimersByTimeAsync(0);
        expect(service.isTokenExpired()).toBe(false);
      }
    );

    it('stops trying at some point', async () => {
      storeTokens();
      const { http, result } = await open();
      await result;
      vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });

      becomeVisibleAfter(20 * MINUTE);
      let requests = 0;
      for (let minute = 0; minute < 120; minute++) {
        await vi.advanceTimersByTimeAsync(MINUTE / 2);
        for (const request of http.match(`${ISSUER}/token`)) {
          requests++;
          request.error(new ProgressEvent('error'));
        }
      }

      expect(requests).toBe(11);
    });

    it('follows a sign-out in another tab', async () => {
      storeTokens();
      const { service, result, redirect, signedOut } = await open();
      await result;

      localStorage.removeItem(MARKER);
      window.dispatchEvent(new StorageEvent('storage', { key: MARKER }));

      expect(signedOut).toHaveBeenCalledOnce();
      expect(service.isAuthenticated()).toBe(false);
      expect(service.user()).toBeNull();
      expect(sessionStorage.getItem('access_token')).toBeNull();
      expect(sessionStorage.getItem('refresh_token')).toBeNull();
      expect(redirect).not.toHaveBeenCalled();
    });

    it('follows a missed sign-out when the tab becomes visible', async () => {
      storeTokens();
      const { service, result, signedOut } = await open();
      await result;

      localStorage.removeItem(MARKER);
      document.dispatchEvent(new Event('visibilitychange'));

      expect(signedOut).toHaveBeenCalledOnce();
      expect(service.isAuthenticated()).toBe(false);
    });

    it('stays signed out if a renewal is answered after the sign-out', async () => {
      storeTokens();
      const { http, service, result } = await open();
      await result;
      becomeVisibleAfter(20 * MINUTE);
      await settle();

      localStorage.removeItem(MARKER);
      window.dispatchEvent(new StorageEvent('storage', { key: MARKER }));
      http.expectOne(`${ISSUER}/token`).flush(renewed);
      await settle();

      expect(service.isAuthenticated()).toBe(false);
      expect(sessionStorage.getItem('access_token')).toBeNull();
      expect(localStorage.getItem(MARKER)).toBeNull();
    });

    it('is signed out if the user signed out while the tab was closed', async () => {
      storeTokens();
      localStorage.removeItem(MARKER);

      const { service, result } = await open();

      await result;
      expect(service.isAuthenticated()).toBe(false);
      expect(sessionStorage.getItem('access_token')).toBeNull();
    });

    it('removes the marker when signing out', async () => {
      storeTokens();
      const { oAuth, service, result } = await open();
      await result;
      const logOut = vi
        .spyOn(oAuth, 'logOut')
        .mockImplementation(() => undefined);

      await service.signOut();

      expect(logOut).toHaveBeenCalledOnce();
      expect(localStorage.getItem(MARKER)).toBeNull();
    });
  });

  describe('quiet check', () => {
    const url = '/blog?tag=t1&state=s1';

    async function open(page = url) {
      const context = setup(page);
      const redirect = vi
        .spyOn(context.oAuth, 'initLoginFlow')
        .mockImplementation(() => undefined);
      const result = context.service.runInitialLoginSequence();
      await discover(context.http);
      await result;
      return { ...context, redirect };
    }

    it('asks once per tab without a form', async () => {
      localStorage.setItem(MARKER, 'true');
      const first = await open();
      void first.service.checkSession();
      expect(first.redirect).toHaveBeenCalledExactlyOnceWith('quiet', {
        prompt: 'none',
      });
      expect(sessionStorage.getItem('requested_route')).toBe(url);

      // a reload of the same tab
      TestBed.resetTestingModule();
      const second = await open();
      await second.service.checkSession();
      expect(second.redirect).not.toHaveBeenCalled();
    });

    it('does not ask if nobody has signed in in this browser', async () => {
      const { service, redirect } = await open();

      await service.checkSession();

      expect(redirect).not.toHaveBeenCalled();
    });

    it('does not ask if the identity provider cannot be reached', async () => {
      localStorage.setItem(MARKER, 'true');
      const { http, service, oAuth } = setup(url);
      const redirect = vi
        .spyOn(oAuth, 'initLoginFlow')
        .mockImplementation(() => undefined);
      const result = service.runInitialLoginSequence();
      http
        .expectOne(`${ISSUER}/.well-known/openid-configuration`)
        .error(new ProgressEvent('error'));
      await result;

      await service.checkSession();

      expect(redirect).not.toHaveBeenCalled();
      expect(currentUrl()).toBe(url);
    });

    it.each(['login_required', 'interaction_required', 'consent_required'])(
      'opens the page without a message after %s',
      async error => {
        localStorage.setItem(MARKER, 'true');
        sessionStorage.setItem('session_checked', 'true');
        sessionStorage.setItem('nonce', 'n1');
        sessionStorage.setItem('requested_route', url);

        const { service, redirect } = await open(
          `/blog?error=${error}&state=n1%3Bquiet&iss=i1`
        );
        await service.checkSession();

        expect(service.isAuthenticated()).toBe(false);
        expect(service.signInFailed()).toBe(false);
        expect(logger.error).not.toHaveBeenCalled();
        expect(currentUrl()).toBe(url);
        expect(redirect).not.toHaveBeenCalled();
      }
    );

    it('signs in if there is a session', async () => {
      localStorage.setItem(MARKER, 'true');
      sessionStorage.setItem('nonce', 'n1');
      sessionStorage.setItem('requested_route', url);
      const { http, service } = setup('/blog?code=c1&state=n1%3Bquiet');

      const result = service.runInitialLoginSequence();
      await discover(http);
      http
        .expectOne(`${ISSUER}/token`)
        .flush({ access_token: 'a1', token_type: 'Bearer', expires_in: 300 });

      await result;
      expect(service.isAuthenticated()).toBe(true);
      expect(currentUrl()).toBe(url);
    });
  });
});
