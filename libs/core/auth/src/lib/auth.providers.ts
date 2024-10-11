import {
  APP_INITIALIZER,
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import {
  ENVIRONMENT_CONFIG,
  EnvironmentConfig,
} from '@eam-js/core/environment-config';
import { AuthConfig, provideOAuthClient } from 'angular-oauth2-oidc';
import { authCodeFlowConfig } from './auth-config';
import { authModuleConfig } from './auth-module-config';
import { AuthService } from './auth.service';

export function authAppInitializerFactory(
  authService: AuthService
): () => Promise<unknown> {
  return () => authService.runInitialLoginSequence();
}

export function provideAuth(
  config?: Partial<AuthConfig> | null | undefined
): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: APP_INITIALIZER,
      useFactory: authAppInitializerFactory,
      deps: [AuthService],
      multi: true,
    },
    {
      provide: AuthConfig,
      useFactory: (environmentConfig: EnvironmentConfig) =>
        Object.assign({}, authCodeFlowConfig, config, {
          issuer: environmentConfig.authUrl,
        }),
      deps: [ENVIRONMENT_CONFIG],
    },
    provideOAuthClient(authModuleConfig),
  ]);
}
