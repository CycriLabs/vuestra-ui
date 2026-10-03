import { HttpErrorResponse } from '@angular/common/http';

/**
 * A single, backend independent error detail, e.g. a constraint violation.
 */
export interface ApiErrorDetail {
  code?: string;
  message: string;
  source?: unknown;
  value?: unknown;
}

/**
 * Normalized error thrown for every failed HTTP request. Backend specific
 * error bodies are mapped into this shape by {@link HttpErrorMapper}s.
 */
export class ApiError extends Error {
  override readonly name = 'ApiError';

  constructor(
    message: string,
    readonly status: number,
    readonly details: ApiErrorDetail[] = [],
    readonly code?: string,
    options?: { cause?: HttpErrorResponse }
  ) {
    super(message, options);
  }
}

declare module '@tanstack/angular-query-experimental' {
  interface Register {
    defaultError: ApiError;
  }
}
