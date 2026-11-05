import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import {
  EnvironmentProviders,
  InjectionToken,
  makeEnvironmentProviders,
} from '@angular/core';
import { ApiError } from './http-error';

/**
 * Maps a backend specific error response into an {@link ApiError}. Returns
 * `undefined` if the response is not in a format the mapper understands.
 */
export type HttpErrorMapper = (
  response: HttpErrorResponse,
  request: HttpRequest<unknown>
) => ApiError | undefined;

export const HTTP_ERROR_MAPPERS = new InjectionToken<HttpErrorMapper[]>(
  '[@vuestra/core/http] HTTP Error Mappers'
);

/**
 * Registers error mappers. They are tried in order; the first one returning an
 * error wins. Unmapped responses fall back to a generic error message.
 */
export function provideHttpErrorMappers(
  ...mappers: HttpErrorMapper[]
): EnvironmentProviders {
  return makeEnvironmentProviders(
    mappers.map(mapper => ({
      provide: HTTP_ERROR_MAPPERS,
      useValue: mapper,
      multi: true,
    }))
  );
}
