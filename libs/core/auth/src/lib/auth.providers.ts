import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import {
  ENVIRONMENT_CONFIG,
  EnvironmentConfig,
} from '@eam-js/core/environment-config';
import { HttpConfiguration } from '@eam-js/core/http';
import {
  AuthConfig,
  OAuthModuleConfig,
  provideOAuthClient,
} from 'angular-oauth2-oidc';
import {
  AuthConfigOptions,
  createAuthConfig,
  createAuthModuleConfig,
} from './auth-config-creator';
import { AuthService } from './auth.service';

export function authAppInitializerFactory(
  authService: AuthService,
  config?: Partial<AuthConfigOptions> | null | undefined
): () => Promise<unknown> {
  return () => authService.runInitialLoginSequence(config?.forceLogin);
}

export function provideAuth(
  config?: Partial<AuthConfigOptions> | null | undefined
): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const initializerFn = authAppInitializerFactory(
        inject(AuthService),
        config
      );
      return initializerFn();
    }),
    {
      provide: AuthConfig,
      useFactory: (environmentConfig: EnvironmentConfig) =>
        createAuthConfig(
          Object.assign({}, config, { issuer: environmentConfig.authUrl })
        ),
      deps: [ENVIRONMENT_CONFIG],
    },
    provideOAuthClient(),
    {
      provide: OAuthModuleConfig,
      deps: [HttpConfiguration],
      useFactory: createAuthModuleConfig,
    },
  ]);
}
