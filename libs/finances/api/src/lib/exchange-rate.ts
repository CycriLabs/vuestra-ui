import { CollectionRequestDto } from '@vuestra/backend/api';

/**
 * Origin of an exchange rate. The synchronization never overwrites a
 * `MANUAL` rate; setting a `SYNCHRONIZED` rate makes it `MANUAL`.
 */
export const ExchangeRateSources = ['MANUAL', 'SYNCHRONIZED'] as const;
export type ExchangeRateSource = (typeof ExchangeRateSources)[number];

/**
 * Exchange rate valid from its date on until the next rate of the same pair:
 * `1 fromCurrency = rate toCurrency`.
 */
export interface ExchangeRateDto {
  id: string;
  fromCurrency: string;
  toCurrency: string;
  date: string;
  rate: number;
  /** Read only. */
  source: ExchangeRateSource;
  creator: string;
  created: string;
  updated: string;
}

/**
 * Creates the rate or replaces the rate of the same pair and date.
 */
export interface SetExchangeRateDto {
  fromCurrency: string;
  toCurrency: string;
  date: string;
  /**
   * Amount of `toCurrency` for one unit of `fromCurrency`. A decimal string,
   * e.g. `'1.0850'`, keeps the precision the user entered.
   */
  rate: string;
}

/**
 * Filters of the exchange-rate list; all given filters must match. The dates
 * (e.g. `'2026-10-16'`) filter the date a rate is valid from. Sortable with
 * `$sort` by `fromCurrency`, `toCurrency`, `date`, `rate` and `source`.
 */
export interface ExchangeRateQueryParams extends CollectionRequestDto {
  fromCurrency?: string;
  toCurrency?: string;
  /** Only rates of exactly this date. */
  date?: string;
  /** Only rates of this date or later. */
  startDate?: string;
  /** Only rates of this date or earlier. */
  endDate?: string;
  source?: ExchangeRateSource;
}

export type ExchangeRateSyncStatus =
  | 'RUNNING'
  | 'SUCCEEDED'
  | 'COMPLETED_WITH_ERRORS'
  | 'FAILED';

export type ExchangeRateSyncTrigger = 'SCHEDULED' | 'MANUAL';

/**
 * Status and result of a run of the exchange-rate synchronization. Every
 * retrieved rate is counted exactly once as created, updated, skipped or
 * failed.
 */
export interface ExchangeRateSyncDto {
  status: ExchangeRateSyncStatus;
  trigger: ExchangeRateSyncTrigger;
  /** Id of the provider the rates are read from, e.g. `frankfurter`. */
  provider: string;
  /**
   * Currency of one unit of every synchronized rate (`fromCurrency`); not yet
   * known right after the start.
   */
  baseCurrency?: string;
  /**
   * Currencies the rates are requested for (`toCurrency`); not yet known
   * right after the start.
   */
  currencies?: string[];
  startDate: string;
  endDate: string;
  startedAt: string;
  finishedAt?: string;
  retrieved: number;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  /** Reasons of the failures; the number of messages is limited. */
  errors: string[];
}

/**
 * Starts a synchronization of the rates of a date range, both days included.
 * Without dates, the configured look-back window up to today is synchronized.
 */
export interface SyncExchangeRatesDto {
  startDate?: string;
  /** Must not be in the future. */
  endDate?: string;
}
