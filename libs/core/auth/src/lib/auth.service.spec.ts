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
    sessionStorage.clear();
    logger.error.mockClear();
  });

  afterEach(() => {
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
});
