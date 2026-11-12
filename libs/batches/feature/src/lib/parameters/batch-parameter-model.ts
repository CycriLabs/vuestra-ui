import {
  maxLength,
  min,
  max,
  pattern,
  required,
  SchemaFn,
  SchemaPath,
  validate,
} from '@angular/forms/signals';
import { BatchJobParameter } from '@vuestra/batches/api';
import { ApiError } from '@vuestra/core/http';
import { format, isValid, parse, parseISO } from 'date-fns';

/**
 * The value of a parameter in a form: text for STRING, a number for INTEGER
 * and DECIMAL, a boolean for BOOLEAN and a date for DATE and DATETIME;
 * `null` (or an empty text) while not set.
 */
export type BatchParameterValue = string | number | boolean | Date | null;

/** The values of the parameters of a form by their names. */
export type BatchParameterValues = Record<string, BatchParameterValue>;

const DAY_FORMAT = 'yyyy-MM-dd';

function parseDay(value: string): Date | null {
  const day = parse(value, DAY_FORMAT, new Date());
  return isValid(day) ? day : null;
}

function parseInstant(value: string): Date | null {
  const instant = parseISO(value);
  return isValid(instant) ? instant : null;
}

/** Reads a parameter value as sent by the backend into its form value. */
export function parseParameterValue(
  parameter: BatchJobParameter,
  value: string | null | undefined
): BatchParameterValue {
  const text = value?.trim() ?? '';
  switch (parameter.type) {
    case 'BOOLEAN':
      return text === 'true';
    case 'INTEGER':
    case 'DECIMAL': {
      const number = text ? Number(text) : NaN;
      return Number.isFinite(number) ? number : null;
    }
    case 'DATE':
      return text ? parseDay(text) : null;
    case 'DATETIME':
      return text ? parseInstant(text) : null;
    default:
      return value ?? '';
  }
}

/** A decimal number without exponent, e.g. `1e-7` as `'0.0000001'`. */
function decimalToString(value: number): string {
  return value.toLocaleString('en-US', {
    useGrouping: false,
    maximumFractionDigits: 20,
  });
}

/**
 * Writes a form value as the backend expects it: `'42'`, `'12.5'`, `'true'`,
 * `'2026-11-12'` or an instant in UTC, e.g. `'2026-11-12T07:00:00Z'`;
 * `null` while not set.
 */
export function formatParameterValue(
  parameter: BatchJobParameter,
  value: BatchParameterValue
): string | null {
  if (value === null || value === '') {
    return null;
  }
  switch (parameter.type) {
    case 'BOOLEAN':
      return String(value === true);
    case 'INTEGER':
    case 'DECIMAL':
      return typeof value === 'number' ? decimalToString(value) : null;
    case 'DATE':
      return value instanceof Date ? format(value, DAY_FORMAT) : null;
    case 'DATETIME':
      return value instanceof Date
        ? value.toISOString().replace('.000Z', 'Z')
        : null;
    default:
      return String(value);
  }
}

/**
 * The form values of the parameters: the given values (e.g. of a schedule),
 * else the defaults.
 */
export function createParameterValues(
  parameters: readonly BatchJobParameter[],
  initial?: Record<string, string> | null
): BatchParameterValues {
  return Object.fromEntries(
    parameters.map(parameter => [
      parameter.name,
      parseParameterValue(
        parameter,
        initial && parameter.name in initial
          ? initial[parameter.name]
          : parameter.defaultValue
      ),
    ])
  );
}

/**
 * The values to send; parameters that are not set are left out, so the
 * backend uses their defaults.
 */
export function toParameterStrings(
  parameters: readonly BatchJobParameter[],
  values: BatchParameterValues
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const parameter of parameters) {
    const value = formatParameterValue(
      parameter,
      values[parameter.name] ?? null
    );
    if (value !== null) {
      result[parameter.name] = value;
    }
  }
  return result;
}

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

/** Translates the messages of the parameter validation. */
export interface BatchParameterMessages {
  translate(key: string, params?: Record<string, unknown>): string;
  /** A date, with its time for DATETIME, in the user's locale and zone. */
  formatDate(date: Date, withTime: boolean): string;
}

const ERRORS = 'batches.parameters.errors';

type NumberPath = SchemaPath<number | null>;
type DatePath = SchemaPath<Date | null>;
type TextPath = SchemaPath<string>;

/**
 * The client-side validation of parameter values: required, the bounds of
 * numbers and dates, whole numbers for INTEGER, and the maximum length and
 * pattern of texts. Apply it to the field holding the values:
 *
 * ```ts
 * form(model, path => apply(path.parameters, batchParametersSchema(...)));
 * ```
 */
export function batchParametersSchema(
  parameters: readonly BatchJobParameter[],
  messages: BatchParameterMessages
): SchemaFn<BatchParameterValues> {
  const t = messages.translate;
  return path => {
    for (const parameter of parameters) {
      const field = path[parameter.name];
      if (parameter.required && parameter.type !== 'BOOLEAN') {
        // the messages are translated when shown, after the translations loaded
        required(field, { message: () => t(`${ERRORS}.required`) });
      }
      switch (parameter.type) {
        case 'STRING':
          stringRules(field as TextPath, parameter, messages);
          break;
        case 'INTEGER':
        case 'DECIMAL':
          numberRules(field as NumberPath, parameter, messages);
          break;
        case 'DATE':
        case 'DATETIME':
          dateRules(field as DatePath, parameter, messages);
          break;
      }
    }
  };
}

function stringRules(
  field: TextPath,
  parameter: BatchJobParameter,
  { translate: t }: BatchParameterMessages
) {
  if (parameter.maxLength != null) {
    const limit = parameter.maxLength;
    maxLength(field, limit, {
      message: () => t(`${ERRORS}.max-length`, { maxLength: limit }),
    });
  }
  const regex = parameter.pattern ? fullMatch(parameter.pattern) : null;
  if (regex) {
    pattern(field, regex, {
      message: () => t(`${ERRORS}.pattern`, { pattern: parameter.pattern }),
    });
  }
  if (parameter.allowedValues.length > 0) {
    validate(field, ({ value }) =>
      value() && !parameter.allowedValues.includes(value())
        ? {
            kind: 'allowed-values',
            message: t(`${ERRORS}.allowed-values`, {
              values: parameter.allowedValues.join(', '),
            }),
          }
        : undefined
    );
  }
}

function numberRules(
  field: NumberPath,
  parameter: BatchJobParameter,
  { translate: t }: BatchParameterMessages
) {
  if (parameter.type === 'INTEGER') {
    validate(field, ({ value }) => {
      const number = value();
      return number !== null && !Number.isInteger(number)
        ? { kind: 'integer', message: t(`${ERRORS}.integer`) }
        : undefined;
    });
  }
  const lower = parameter.min != null ? Number(parameter.min) : NaN;
  if (Number.isFinite(lower)) {
    min(field, lower, {
      message: () => t(`${ERRORS}.min`, { min: parameter.min }),
    });
  }
  const upper = parameter.max != null ? Number(parameter.max) : NaN;
  if (Number.isFinite(upper)) {
    max(field, upper, {
      message: () => t(`${ERRORS}.max`, { max: parameter.max }),
    });
  }
}

function dateRules(
  field: DatePath,
  parameter: BatchJobParameter,
  { translate: t, formatDate }: BatchParameterMessages
) {
  const withTime = parameter.type === 'DATETIME';
  const lower = parseParameterValue(parameter, parameter.min) as Date | null;
  const upper = parseParameterValue(parameter, parameter.max) as Date | null;
  validate(field, ({ value }) => {
    const date = value();
    if (!date) {
      return undefined;
    }
    if (lower && date < lower) {
      return {
        kind: 'minDate',
        message: t(`${ERRORS}.min-date`, {
          min: formatDate(lower, withTime),
        }),
      };
    }
    if (upper && date > upper) {
      return {
        kind: 'maxDate',
        message: t(`${ERRORS}.max-date`, {
          max: formatDate(upper, withTime),
        }),
      };
    }
    return undefined;
  });
}

/** A backend error about a parameter, or about the request as a whole. */
export interface BatchParameterServerError {
  /** Name of the parameter, `null` for the request. */
  name: string | null;
  message: string;
}

/**
 * Splits a backend error into its messages and assigns those about a
 * parameter to it: the source of a detail names it, e.g. `parameters.days`,
 * or the message does, e.g. `Parameter "days" must be at most 30.`.
 */
export function toParameterServerErrors(
  error: ApiError,
  parameters: readonly BatchJobParameter[],
  unreachable: string
): BatchParameterServerError[] {
  if (error.status === 0) {
    return [{ name: null, message: unreachable }];
  }
  const names = new Set(parameters.map(parameter => parameter.name));
  const details =
    error.details.length > 0
      ? error.details
      : [{ message: error.message, source: undefined }];
  return details.map(({ message, source }) => {
    const fromSource =
      typeof source === 'string' ? source.split('.').pop() : undefined;
    const fromMessage = /Parameter "([^"]+)"/.exec(message)?.[1];
    const name = [fromSource, fromMessage].find(
      candidate => !!candidate && names.has(candidate)
    );
    return { name: name ?? null, message };
  });
}
