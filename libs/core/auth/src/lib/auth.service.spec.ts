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

  it('reports a failed login', async () => {
    const { http, service, oAuth } = setup(
      '/home?state=n1&error=access_denied'
    );
    const signOut = vi
      .spyOn(oAuth, 'logOut')
      .mockImplementation(() => undefined);
    sessionStorage.setItem('nonce', 'n1');

    const result = service.runInitialLoginSequence();
    await discover(http);

    expect(await result).toBe(false);
    expect(signOut).toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalled();
  });
});
