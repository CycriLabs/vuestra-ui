import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ApiError } from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { catchError, MonoTypeOperatorFunction, throwError } from 'rxjs';

type ReceiptError =
  | 'receipt-forbidden'
  | 'receipt-not-found'
  | 'receipt-not-processed'
  | 'receipt-too-large'
  | 'server-not-available';

/**
 * Explains failed requests for receipts whose response has no message for the
 * user. Messages the backend wrote for the user are kept.
 */
export function injectReceiptErrors() {
  const transloco = inject(TranslocoService);

  const explain = <T>(
    keyOf: (error: ApiError) => ReceiptError | null
  ): MonoTypeOperatorFunction<T> =>
    catchError((error: unknown) => {
      const key = error instanceof ApiError ? keyOf(error) : null;
      return throwError(() =>
        key && error instanceof ApiError
          ? new ApiError(
              transloco.translate(`finances.errors.${key}`),
              error.status,
              [],
              error.code
            )
          : error
      );
    });

  return {
    upload: <T>() => explain<T>(uploadError),
    download: <T>() => explain<T>(downloadError),
  };
}

function uploadError(error: ApiError): ReceiptError | null {
  switch (error.status) {
    case 0:
      return 'server-not-available';
    case 403:
      // a missing role permission is answered without a body
      return hasBody(error) ? null : 'receipt-forbidden';
    case 413:
      return 'receipt-too-large';
  }
  // the message is the raw answer of the AI provider
  return error.status >= 500 ? 'receipt-not-processed' : null;
}

/** The message of the backend is not readable here: the body is a blob. */
function downloadError(error: ApiError): ReceiptError | null {
  switch (error.status) {
    case 0:
      return 'server-not-available';
    case 404:
      return 'receipt-not-found';
  }
  return null;
}

function hasBody(error: ApiError): boolean {
  return error.cause instanceof HttpErrorResponse && !!error.cause.error;
}
