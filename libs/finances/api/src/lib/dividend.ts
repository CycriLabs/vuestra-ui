/**
 * Status of a month of the dividend report:
 * - `UNAVAILABLE`: no data, e.g. before the first holding or dividend; the
 *   amounts are missing, not zero.
 * - `RECEIVED`: past month with the dividends received; zero if nothing was
 *   paid.
 * - `PARTIAL`: current month with the dividends received so far and the
 *   forecast of the rest.
 * - `FORECAST`: future month with the forecast.
 */
export const DividendMonthStatuses = [
  'UNAVAILABLE',
  'RECEIVED',
  'PARTIAL',
  'FORECAST',
] as const;

export type DividendMonthStatus = (typeof DividendMonthStatuses)[number];

/**
 * Kind of a dividend payment: a booked dividend trade, the expected payment of
 * a dividend the company declared, or an expected payment estimated from the
 * dividends of the last twelve months.
 */
export const DividendPaymentTypes = [
  'RECEIVED',
  'ANNOUNCED',
  'ESTIMATED',
] as const;

export type DividendPaymentType = (typeof DividendPaymentTypes)[number];

/** Whether amounts are shown after (`net`) or before (`gross`) taxes and fees. */
export type DividendAmountMode = 'net' | 'gross';

/** Dividend amount in the currency of the report. */
export interface DividendAmountDto {
  net: number;
  gross: number;
}

export interface DividendMonthDto {
  /** ISO 8601 year and month, e.g. `2026-09`. */
  month: string;
  status: DividendMonthStatus;
  /** Missing for future and unavailable months. */
  received?: DividendAmountDto;
  /**
   * Missing for past and unavailable months and for months without dividend
   * data of the held securities.
   */
  forecast?: DividendAmountDto;
}

/** Totals of the months; an amount is missing if no month has it. */
export interface DividendTotalDto {
  received?: DividendAmountDto;
  forecast?: DividendAmountDto;
  sum?: DividendAmountDto;
}

export interface DividendPaymentDto {
  /** Month of the `paymentDate`, e.g. `2026-09`. */
  month: string;
  type: DividendPaymentType;
  securityId: string;
  ticker: string;
  name: string;
  /** Missing for received payments. */
  exDate?: string;
  /**
   * Booking date of a received payment, (expected) payment date of the others;
   * the ex date if the payment date is unknown.
   */
  paymentDate: string;
  quantity: number;
  /** Gross dividend per share in the `securityCurrency`. */
  amountPerShare: number;
  securityCurrency: string;
  net: number;
  gross: number;
  /**
   * Whether the net amount of an expected payment equals its gross amount,
   * because no dividend of the security was booked in the last twelve months
   * to derive the taxes from.
   */
  netEstimated: boolean;
}

export interface DividendSecurityDto {
  securityId: string;
  ticker: string;
  name: string;
}

/** Range of years, both included. */
export interface YearRangeDto {
  from: number;
  to: number;
}

/**
 * Dividends of a year per month: received dividends of past months and the
 * forecast of the current and future months.
 */
export interface DividendReportDto {
  year: number;
  currency: string;
  /**
   * Years with data, from the first holding or dividend to the last year of
   * the forecast; missing if there is no data at all.
   */
  availableYears?: YearRangeDto;
  /** The twelve months of the year in order. */
  months: DividendMonthDto[];
  total: DividendTotalDto;
  /** Received and expected payments of the year, ordered by payment date. */
  payments: DividendPaymentDto[];
  /** Securities held today without dividend data; missing in the forecast. */
  securitiesWithoutData: DividendSecurityDto[];
  /** Latest successful dividend synchronization; missing if never. */
  lastSyncAt?: string;
}

export interface DividendReportParams {
  /** Defaults to the current year. */
  year?: number;
  /** Defaults to the configured reporting currency. */
  currency?: string;
}

export type DividendSyncStatus =
  | 'RUNNING'
  | 'SUCCEEDED'
  | 'PARTIALLY_FAILED'
  | 'FAILED';

export type DividendSyncTrigger = 'SCHEDULED' | 'MANUAL';

export interface DividendSyncFailureDto {
  securityId: string;
  /** Missing if the security does not exist. */
  ticker?: string;
  message: string;
}

/**
 * Status and result of a run of the dividend synchronization of the held
 * securities.
 */
export interface DividendSyncDto {
  status: DividendSyncStatus;
  trigger: DividendSyncTrigger;
  /** Id of the dividend data provider, e.g. `alpha-vantage`. */
  provider: string;
  /** Whether recently synchronized securities were synchronized again. */
  force: boolean;
  startedAt: string;
  finishedAt?: string;
  securities: number;
  succeeded: number;
  /** Synchronized within the refresh interval. */
  skipped: number;
  failed: number;
  created: number;
  updated: number;
  /** Latest successful synchronization of any security; missing if never. */
  lastSuccessAt?: string;
  /** Reason the run was stopped or failed as a whole. */
  error?: string;
  /** Failed securities; the number of entries is limited. */
  failures: DividendSyncFailureDto[];
}

/**
 * Starts a dividend synchronization of the held securities. Without `force`,
 * securities synchronized within the refresh interval are skipped.
 */
export interface SyncDividendsDto {
  force?: boolean;
}
