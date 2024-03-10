import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type HandleError = <T>(
  operation?: string,
  result?: T
) => (error: HttpErrorResponse | Error) => Observable<T>;

@Injectable()
export class HttpErrorHandler {
  parseErrorObject(
    error: HttpErrorResponse | Error | string,
    technical: boolean = true
  ): string {
    if (typeof error === 'string') {
      return error;
    }

    if (!(error instanceof HttpErrorResponse)) {
      return error.message;
    }

    if (error.status === 0) {
      return 'The server is currently not available.';
    }

    if (!error.error) {
      return this.handleErrorCodes(error);
    }

    if (!error.error.message && !error.error.info) {
      return `The server returned code ${error.status} with body "${error.error}".`;
    } else if (!error.error.code) {
      return `${error.error.message || error.error.info}`;
    }

    if (technical) {
      return `(${error.error.code}) ${error.error.message || error.error.info}`;
    }
    const matches = /Exception: (.*)$/.exec(error.error.message);
    return matches
      ? matches[matches.length - 1]
      : error.error.message || error.error.info;
  }

  handleErrorCodes(error: HttpErrorResponse): string {
    switch (error.status) {
      case 401:
        return `Authentication failed.`;
      case 404:
        return `The requested endpoint '${error.url}' is not existing.`;
    }
    return `The server returned code ${error.status} with no body.`;
  }
}
