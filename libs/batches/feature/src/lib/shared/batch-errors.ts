import { ApiError } from '@vuestra/core/http';

/**
 * Message of a failed request for the user: a server that cannot be reached
 * (status 0) and a record that does not exist (404) are reported with the
 * given translated texts instead of the technical cause.
 */
export function batchErrorMessage(
  error: ApiError,
  messages: { unreachable: string; notFound?: string }
): string {
  if (error.status === 0) {
    return messages.unreachable;
  }
  if (error.status === 404 && messages.notFound) {
    return messages.notFound;
  }
  return error.message;
}
