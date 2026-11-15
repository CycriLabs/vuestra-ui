import { pattern, SchemaFn, SchemaPath } from '@angular/forms/signals';
import { BatchJobParameter } from '@vuestra/batches/api';
import { ApiError } from '@vuestra/core/http';
import { isEmptyPropertyValue, PropertyValues } from '@vuestra/properties/api';
import {
  createPropertyValues,
  PROPERTY_ERRORS_I18N,
  propertiesSchema,
} from '@vuestra/properties/shared';

/**
 * Batch job parameters are property definitions, so the forms use the
 * properties library: `property-form` renders the controls, these helpers
 * add what is special to batch jobs.
 */

/** Prefix of the source of a backend error about a parameter. */
const SOURCE_PREFIX = 'parameters.';

/**
 * Turns a Java regular expression into one that matches the whole value;
 * `null` if JavaScript does not understand it, the backend checks it then.
 */
export function fullMatch(regex: string): RegExp | null {
  try {
    return new RegExp(`^(?:${regex})$`);
  } catch {
    return null;
  }
}

/**
 * The client-side validation of parameter values: that of the properties
 * library and the pattern of texts. Apply it to the field holding the values:
 *
 * ```ts
 * form(model, path => apply(path.parameters, batchParametersSchema(...)));
 * ```
 */
export function batchParametersSchema(
  parameters: readonly BatchJobParameter[]
): SchemaFn<PropertyValues> {
  const properties = propertiesSchema([...parameters]);
  return path => {
    properties(path);
    for (const parameter of parameters) {
      const regex =
        parameter.type === 'TEXT' && parameter.pattern
          ? fullMatch(parameter.pattern)
          : null;
      if (regex) {
        pattern(path[parameter.key] as SchemaPath<string>, regex);
      }
    }
  };
}

/** Types whose controls are text inputs, which hold `''` instead of `null`. */
const TEXT_TYPES: readonly string[] = ['TEXT', 'TEXTAREA', 'URL'];

/**
 * The form values of the parameters: the given values (e.g. of a schedule),
 * else the defaults; texts without value are empty.
 */
export function createParameterValues(
  parameters: readonly BatchJobParameter[],
  initial?: PropertyValues | null
): PropertyValues {
  const values = createPropertyValues([...parameters], initial);
  for (const { key, type } of parameters) {
    if (TEXT_TYPES.includes(type) && values[key] === null) {
      values[key] = '';
    }
  }
  return values;
}

/**
 * The values to send: only those of the given parameters and without empty
 * ones, so the backend uses their defaults.
 */
export function toParameterValues(
  parameters: readonly BatchJobParameter[],
  values: PropertyValues
): PropertyValues {
  const result: PropertyValues = {};
  for (const { key } of parameters) {
    const value = values[key];
    if (!isEmptyPropertyValue(value)) {
      result[key] = value;
    }
  }
  return result;
}

/** A backend error about a parameter, or about the request as a whole. */
export interface BatchParameterServerError {
  /** Key of the parameter, `null` for the request. */
  key: string | null;
  message: string;
}

/**
 * Splits a backend error into its messages and assigns those about a
 * parameter to it by their source, e.g. `parameters.days`. Errors with a
 * property error code are translated like those of other properties.
 */
export function toParameterServerErrors(
  error: ApiError,
  parameters: readonly BatchJobParameter[],
  translate: (key: string, params?: Record<string, unknown>) => string
): BatchParameterServerError[] {
  if (error.status === 0) {
    return [{ key: null, message: translate('batches.errors.unreachable') }];
  }
  const keys = new Set(parameters.map(parameter => parameter.key));
  const details =
    error.details.length > 0
      ? error.details
      : [{ message: error.message, source: undefined, code: undefined }];
  return details.map(({ message, source, code, value }) => {
    const key =
      typeof source === 'string' && source.startsWith(SOURCE_PREFIX)
        ? source.slice(SOURCE_PREFIX.length)
        : null;
    return {
      key: key !== null && keys.has(key) ? key : null,
      message: code?.startsWith('PROPERTY_')
        ? translateCode(code, value, message, translate)
        : message,
    };
  });
}

function translateCode(
  code: string,
  value: unknown,
  message: string,
  translate: (key: string, params?: Record<string, unknown>) => string
): string {
  const key = `${PROPERTY_ERRORS_I18N}.${code}`;
  const translated = translate(key, { value: value ?? '' });
  return translated === key ? message : translated;
}
