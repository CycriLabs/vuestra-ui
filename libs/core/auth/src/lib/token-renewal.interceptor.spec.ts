import {
  HTTP_INTERCEPTORS,
  HttpClient,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OAuthModuleConfig } from 'angular-oauth2-oidc';
import { AuthService } from './auth.service';
import { TokenRenewalInterceptor } from './token-renewal.interceptor';

const API = 'https://api.example.com';
const ISSUER = 'https://iam.example.com/realms/demo';

describe('TokenRenewalInterceptor', () => {
  function setup(expired: boolean) {
    let finish: () => void = () => undefined;
    const auth = {
      isTokenExpired: () => expired,
      isIdentityProvider: (url: string) => url.startsWith(ISSUER),
      renewToken: vi.fn(() => new Promise<void>(resolve => (finish = resolve))),
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        {
          provide: HTTP_INTERCEPTORS,
          useClass: TokenRenewalInterceptor,
          multi: true,
        },
        {
          provide: OAuthModuleConfig,
          useValue: {
            // an empty address of the API matches every URL
            resourceServer: { allowedUrls: [API, ''], sendAccessToken: true },
          },
        },
        { provide: AuthService, useValue: auth },
      ],
    });
    return {
      auth,
      client: TestBed.inject(HttpClient),
      http: TestBed.inject(HttpTestingController),
      finish: async () => {
        finish();
        await Promise.resolve();
      },
    };
  }

  it('lets a request wait for the new token', async () => {
    const { client, http, finish } = setup(true);

    client.get(`${API}/issues`).subscribe();
    http.expectNone(`${API}/issues`);

    await finish();
    http.expectOne(`${API}/issues`);
  });

  it('sends a request with a fresh token at once', () => {
    const { auth, client, http } = setup(false);

    client.get(`${API}/issues`).subscribe();

    http.expectOne(`${API}/issues`);
    expect(auth.renewToken).not.toHaveBeenCalled();
  });

  it('does not hold back the renewal itself', () => {
    const { auth, client, http } = setup(true);

    client.post(`${ISSUER}/token`, {}).subscribe();

    http.expectOne(`${ISSUER}/token`);
    expect(auth.renewToken).not.toHaveBeenCalled();
  });
});
