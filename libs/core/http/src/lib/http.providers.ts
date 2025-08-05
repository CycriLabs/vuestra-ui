import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withFetch,
  withInterceptorsFromDi,
} from '@angular/common/http';
import {
  EnvironmentProviders,
  InjectionToken,
  makeEnvironmentProviders,
} from '@angular/core';
import {
  provideTanStackQuery,
  QueryClient,
  withDevtools,
} from '@tanstack/angular-query-experimental';
import { HttpConfiguration } from './configuration';
import { HttpErrorHandler } from './http-error-handler.service';
import { HttpErrorInterceptor } from './http-error.interceptor';

export const QUERY_CLIENT = new InjectionToken(
  '[@eam-js/core/http] Query Client',
  {
    factory: () => new QueryClient(),
  }
);

export function provideHttp(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideHttpClient(withFetch(), withInterceptorsFromDi()),
    provideTanStackQuery(QUERY_CLIENT, withDevtools()),
    HttpConfiguration,
    HttpErrorHandler,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpErrorInterceptor,
      multi: true,
    },
  ]);
}
