import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpError, HttpErrorResponseDetails } from './http-error';

export type HandleError = <T>(
  operation?: string,
  result?: T
) => (error: HttpErrorResponse | Error) => Observable<T>;

@Injectable()
export class HttpErrorHandler {
  createHttpError(errResponse: HttpErrorResponse, technical = true): HttpError {
    return new HttpError(
      this.parseErrorObject(errResponse, technical),
      errResponse,
      errResponse.error?.details || []
    );
  }

  private parseErrorObject(
    errResponse: HttpErrorResponse | Error | string,
    technical = true
  ): string {
    if (typeof errResponse === 'string') {
      return errResponse;
    }

    if (!(errResponse instanceof HttpErrorResponse)) {
      return errResponse.message;
    }

    if (errResponse.status === 0) {
      return 'The server is currently not available.';
    }

    if (!errResponse.error) {
      return this.handleErrorCodes(errResponse);
    }

    const error = errResponse.error as HttpErrorResponseDetails;
    if (
      Array.isArray(error.details) &&
      error.details.length === 1 &&
      error.details[0]
    ) {
      return error.details[0].detail;
    } else if (Array.isArray(error.details) && error.details.length > 1) {
      return 'An error occurred. Please check the details.';
    }

    if (!error.message) {
      return `The server returned code ${error.errorCode} with message "${errResponse.statusText}".`;
    }

    if (technical) {
      return `(${error.family}) ${error.errorCode} - ${error.message}`;
    }

    const matches = /Exception: (.*)$/.exec(error.message);
    const match =
      matches && matches[matches.length - 1]
        ? matches[matches.length - 1]
        : null;
    return match ? match : error.message;
  }

  private handleErrorCodes(error: HttpErrorResponse): string {
    switch (error.status) {
      case 401:
        return `Authentication failed.`;
      case 404:
        return `The requested endpoint '${error.url}' is not existing.`;
    }
    return `The server returned code ${error.status} with no body.`;
  }
}
