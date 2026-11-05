import { ApiError } from '@vuestra/core/http';

/**
 * The error as {@link ApiError}, e.g. to show it in an error box. Errors not
 * caused by a request, e.g. thrown by an adapter, get status `0`.
 */
export function toApiError(error: Error | null | undefined): ApiError | null {
  if (!error || error instanceof ApiError) {
    return error ?? null;
  }
  return new ApiError(error.message, 0);
}
