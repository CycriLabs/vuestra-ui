import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiError } from './http-error';
import { HTTP_ERROR_MAPPERS } from './http-error-mapper';

@Injectable()
export class HttpErrorHandler {
  private readonly mappers =
    inject(HTTP_ERROR_MAPPERS, { optional: true }) ?? [];

  createApiError(
    response: HttpErrorResponse,
    request: HttpRequest<unknown>
  ): ApiError {
    for (const mapper of this.mappers) {
      const error = mapper(response, request);
      if (error) {
        return error;
      }
    }
    return new ApiError(
      this.fallbackMessage(response),
      response.status,
      [],
      undefined,
      { cause: response }
    );
  }

  private fallbackMessage(response: HttpErrorResponse): string {
    switch (response.status) {
      case 0:
        return 'The server is currently not available.';
      case 401:
        return 'Authentication failed.';
      case 404:
        return `The requested endpoint '${response.url}' is not existing.`;
    }
    if (!response.error) {
      return `The server returned code ${response.status} with no body.`;
    }
    return `The server returned code ${response.status} with message "${response.statusText}".`;
  }
}
