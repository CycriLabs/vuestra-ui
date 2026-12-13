import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import {
  EnvironmentProviders,
  inject,
  InjectionToken,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { withDevtools } from '@tanstack/angular-query-devtools/production';
import {
  API_GATEWAY,
  API_URL,
  BATCHES_URL,
  HttpConfiguration,
  MODULE_CONFIGS,
} from './configuration';
import { HttpConfigOptions } from './http-config-options';
import { HttpErrorHandler } from './http-error-handler.service';
import { HttpErrorInterceptor } from './http-error.interceptor';
import { HttpNotFoundInterceptor } from './http-not-found.interceptor';
import { createMutationCache } from './mutation-notifications';

export const QUERY_CLIENT = new InjectionToken(
  '[@vuestra/core/http] Query Client',
  {
    factory: () => new QueryClient({ mutationCache: createMutationCache() }),
  }
);

export function provideHttp(config: HttpConfigOptions): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: API_GATEWAY,
      useValue: config.apiGateway,
    },
    {
      provide: API_URL,
      useFactory: () => config.apiUrl,
    },
    {
      provide: BATCHES_URL,
      useFactory: () => config.batchesUrl,
    },
    {
      provide: MODULE_CONFIGS,
      useValue: {
        moduleName: 'api',
        url: config.apiUrl,
      },
      multi: true,
    },
    {
      provide: MODULE_CONFIGS,
      useValue: {
        moduleName: 'batches',
        url: config.batchesUrl,
      },
      multi: true,
    },
    {
      provide: QUERY_CLIENT,
      useFactory: () =>
        new QueryClient({
          mutationCache: createMutationCache(),
          defaultOptions: {
            queries: {
              retry: config?.queryClient?.retry ?? true,
              refetchOnWindowFocus:
                config?.queryClient?.refetchOnWindowFocus ?? true,
            },
          },
        }),
    },
    provideHttpClient(withInterceptorsFromDi()),
    provideTanStackQuery(
      () => inject(QUERY_CLIENT),
      withDevtools(() => ({ loadDevtools: config.devtools ?? 'auto' }))
    ),
    HttpConfiguration,
    HttpErrorHandler,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpErrorInterceptor,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpNotFoundInterceptor,
      multi: true,
    },
  ]);
}
