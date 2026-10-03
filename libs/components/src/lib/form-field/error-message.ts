import { ValidationError } from '@angular/forms/signals';

/** Validation error kinds that have a generic translation under `formErrors.<kind>`. */
const KNOWN_ERROR_KINDS = new Set([
  'required',
  'min',
  'max',
  'minDate',
  'maxDate',
  'minLength',
  'maxLength',
  'pattern',
  'email',
  'parse',
]);

export interface ErrorTranslation {
  key: string;
  params: Record<string, unknown>;
}

/**
 * Returns the translation key and interpolation params of the generic message
 * for a validation error. Errors of unknown kinds fall back to
 * `formErrors.invalid`.
 */
export function errorTranslation(error: ValidationError): ErrorTranslation {
  const kind = KNOWN_ERROR_KINDS.has(error.kind) ? error.kind : 'invalid';
  const params = Object.fromEntries(
    Object.entries(error).map(([key, value]) => [
      key,
      value instanceof Date ? value.toLocaleDateString() : value,
    ])
  );
  return { key: `formErrors.${kind}`, params };
}
