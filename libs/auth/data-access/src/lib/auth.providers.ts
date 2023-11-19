import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { AuthEffects, authFeature } from './+state';
import { AuthApiService } from './auth-api.service';
import { AUTH_CONFIG, AuthConfiguration, defaultConfig } from './auth-config';
import { AuthErrorInterceptor } from './auth-error.interceptor';
import { AuthHeaderInterceptor } from './auth-header.interceptor';
import { AuthFacade } from './auth.facade';

export function provideAuth(
  config?: Partial<AuthConfiguration> | null | undefined
): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideState(authFeature),
    provideEffects([AuthEffects]),
    {
      provide: AUTH_CONFIG,
      useValue: Object.assign({}, defaultConfig, config),
    },
    AuthApiService,
    AuthFacade,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthHeaderInterceptor,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthErrorInterceptor,
      multi: true,
    },
  ]);
}
