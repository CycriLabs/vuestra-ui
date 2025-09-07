import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { AuthConfig, provideOAuthClient } from 'angular-oauth2-oidc';
import { AuthConfigOptions, createAuthConfig } from './auth-config-creator';
import { AuthService } from './auth.service';

export function authAppInitializerFactory(
  authService: AuthService,
  forceLogin?: boolean
): () => Promise<unknown> {
  return () => authService.runInitialLoginSequence(forceLogin);
}

export function provideAuth(
  config: Partial<AuthConfigOptions> | null | undefined
): EnvironmentProviders {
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
    provideOAuthClient({
      resourceServer: {
        allowedUrls: config?.resourceServer?.allowedUrls || [],
        sendAccessToken: config?.resourceServer?.sendAccessToken ?? true,
      },
    }),
  ]);
}
