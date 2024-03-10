import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withFetch,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { HttpConfiguration } from './configuration';
import { HttpClientService } from './http-client.service';
import { HttpErrorHandler } from './http-error-handler.service';
import { HttpErrorInterceptor } from './http-error.interceptor';

export function provideHttp(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideHttpClient(withFetch(), withInterceptorsFromDi()),
    HttpConfiguration,
    HttpClientService,
    HttpErrorHandler,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpErrorInterceptor,
      multi: true,
    },
  ]);
}
