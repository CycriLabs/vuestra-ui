import { ApiError } from '@vuestra/core/http';
import { format, parse } from '@vuestra/core/time';
import {
  ExchangeRateDto,
  ExchangeRateSyncDto,
  SetExchangeRateDto,
} from '@vuestra/finances/api';
import { DEFAULT_CURRENCY } from '@vuestra/finances/ui';

/** Format of the day a rate is valid from, e.g. '2026-10-16'. */
export const RATE_DATE_FORMAT = 'yyyy-MM-dd';

/** Decimal places the backend stores a rate with. */
export const RATE_SCALE = 10;
/** Digits before the decimal point the backend stores a rate with. */
export const RATE_INTEGER_DIGITS = 9;

export interface ExchangeRateDialogData {
  /** The rate to edit; a new rate is created without one. */
  entity?: ExchangeRateDto | null;
  /**
   * Currency of one unit of the synchronized rates, if known; new rates
   * default to it, as corrections are entered in its direction.
   */
  baseCurrency?: string | null;
}

export interface ExchangeRateModel {
  fromCurrency: string;
  toCurrency: string;
  date: Date | null;
  /** Kept as entered, so no precision is lost to floating point numbers. */
  rate: string;
}

export type RateError = 'format' | 'positive' | 'scale' | 'precision';

export function toExchangeRateModel(
  data: ExchangeRateDialogData | null
): ExchangeRateModel {
  const entity = data?.entity;
  if (!entity) {
    return {
      fromCurrency: data?.baseCurrency || DEFAULT_CURRENCY,
      toCurrency: '',
      date: new Date(),
      rate: '',
    };
  }
  return {
    fromCurrency: entity.fromCurrency,
    toCurrency: entity.toCurrency,
    date: parseRateDate(entity.date),
    rate: rateToString(entity.rate),
  };
}

export function parseRateDate(value: string): Date {
  return parse(value, RATE_DATE_FORMAT, new Date());
}

export function formatRateDate(value: Date): string {
  return format(value, RATE_DATE_FORMAT);
}

/**
 * Writes a rate read from the backend as plain decimal string without an
 * exponent, e.g. `1.085` as `'1.085'` and `1e-7` as `'0.0000001'`.
 */
export function rateToString(rate: number): string {
  return rate.toFixed(RATE_SCALE).replace(/\.?0+$/, '');
}

/** Accepts a decimal comma and surrounding blanks, e.g. `' 1,085 '`. */
export function normalizeRate(value: string): string {
  return value.trim().replace(',', '.');
}

/**
 * Checks a rate entered as text: a positive decimal number the backend can
 * store without rounding.
 */
export function rateError(value: string): RateError | null {
  const rate = normalizeRate(value);
  const match = /^(\d+)(?:\.(\d+))?$/.exec(rate);
  if (!match) {
    return 'format';
  }
  const [, integer, fraction = ''] = match;
  if (!/[1-9]/.test(rate)) {
    return 'positive';
  }
  if (fraction.length > RATE_SCALE) {
    return 'scale';
  }
  if (integer.replace(/^0+/, '').length > RATE_INTEGER_DIGITS) {
    return 'precision';
  }
  return null;
}

export function toSetExchangeRate(
  model: ExchangeRateModel
): SetExchangeRateDto {
  return {
    fromCurrency: model.fromCurrency,
    toCurrency: model.toCurrency,
    date: formatRateDate(model.date as Date),
    rate: normalizeRate(model.rate),
  };
}

/** A backend error about a field of the form, or about the request. */
export interface RateServerError {
  field: keyof ExchangeRateModel | null;
  message: string;
}

const FIELDS: readonly (keyof ExchangeRateModel)[] = [
  'fromCurrency',
  'toCurrency',
  'date',
  'rate',
];

/**
 * Message of a failed request. A server that cannot be reached (status 0) is
 * reported with `unreachable` instead of the technical cause.
 */
export function apiErrorMessage(error: ApiError, unreachable: string): string {
  return error.status === 0 ? unreachable : error.message;
}

/**
 * Splits a backend error into its details; a detail whose source names a
 * field of the form (e.g. `rate` or `set.payload.data.rate`) belongs to it.
 */
export function toServerErrors(
  error: ApiError,
  unreachable: string
): RateServerError[] {
  if (error.details.length === 0) {
    return [{ field: null, message: apiErrorMessage(error, unreachable) }];
  }
  return error.details.map(detail => {
    const name =
      typeof detail.source === 'string'
        ? detail.source.split('.').pop()
        : undefined;
    const field = FIELDS.find(candidate => candidate === name) ?? null;
    return { field, message: detail.message };
  });
}

/** Translation key and params of a description of a synchronization. */
export interface SyncScope {
  key: 'sync-scope' | 'sync-scope-none';
  params: Record<string, string>;
}

/**
 * Describes which rates a run synchronizes, e.g. "Rates of 1 EUR in USD, CHF
 * from frankfurter"; `null` while the backend has not resolved them yet.
 */
export function syncScope(sync: ExchangeRateSyncDto): SyncScope | null {
  if (!sync.baseCurrency || !sync.currencies) {
    return null;
  }
  const params = { base: sync.baseCurrency, provider: sync.provider };
  return sync.currencies.length > 0
    ? {
        key: 'sync-scope',
        params: { ...params, currencies: sync.currencies.join(', ') },
      }
    : { key: 'sync-scope-none', params };
}
