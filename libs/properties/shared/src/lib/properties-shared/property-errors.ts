import { ApiError, ApiErrorDetail } from '@vuestra/core/http';

/** Prefix of the translations of the property error codes. */
export const PROPERTY_ERRORS_I18N = 'properties.errors';

/** The details of an error about properties, i.e. with a `PROPERTY_*` code. */
export function propertyErrorDetails(error: ApiError): ApiErrorDetail[] {
  return error.details.filter(detail => detail.code?.startsWith('PROPERTY_'));
}

/**
 * The messages of the property errors, translated by code with the rejected
 * `value`, e.g. "The property Monitor exists already."; codes without a
 * translation keep the message of the backend. Empty without property
 * errors.
 */
export function propertyErrorMessages(
  error: ApiError,
  translate: (key: string, params: Record<string, unknown>) => string
): string[] {
  return propertyErrorDetails(error).map(detail => {
    const key = `${PROPERTY_ERRORS_I18N}.${detail.code}`;
    const message = translate(key, { value: detail.value ?? '' });
    return message === key ? detail.message : message;
  });
}
