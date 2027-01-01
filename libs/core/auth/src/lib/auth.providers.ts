import { HTTP_INTERCEPTORS } from '@angular/common/http';
import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { AuthConfig, provideOAuthClient } from 'angular-oauth2-oidc';
import { AuthConfigOptions, createAuthConfig } from './auth-config-creator';
import { AuthService } from './auth.service';
import { TokenRenewalInterceptor } from './token-renewal.interceptor';

export function authAppInitializerFactory(
  authService: AuthService,
  forceLogin?: boolean
): () => Promise<unknown> {
  return () => authService.runInitialLoginSequence(forceLogin);
}

export function provideAuth(config: AuthConfigOptions): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const initializerFn = authAppInitializerFactory(
        inject(AuthService),
        config?.forceLogin
      );
      return initializerFn();
    }),
    {
      provide: AuthConfig,
      useFactory: () => createAuthConfig(Object.assign({}, config)),
    },
    // before the interceptor of the library, which adds the token
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TokenRenewalInterceptor,
      multi: true,
    },
    provideOAuthClient({
      resourceServer: {
        allowedUrls: config?.resourceServer?.allowedUrls || [],
        sendAccessToken: config?.resourceServer?.sendAccessToken ?? true,
      },
    }),
  ]);
}
