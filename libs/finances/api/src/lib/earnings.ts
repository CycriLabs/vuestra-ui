/**
 * Securities of the earnings calendar: all tracked securities, the securities
 * on the watchlist or the securities held today.
 */
export const EarningsScopes = ['ALL', 'WATCHED', 'OWNED'] as const;

export type EarningsScope = (typeof EarningsScopes)[number];

/** When the results are announced relative to the trading hours. */
export const EarningsAnnouncementTimings = [
  'BEFORE_MARKET_OPEN',
  'DURING_MARKET_HOURS',
  'AFTER_MARKET_CLOSE',
  'UNKNOWN',
] as const;

export type EarningsAnnouncementTiming =
  (typeof EarningsAnnouncementTimings)[number];

/**
 * Whether the results of an earnings event are still expected or were
 * reported; `REPORTED` once a reported EPS exists or the announcement date has
 * passed.
 */
export const EarningsEventStatuses = ['UPCOMING', 'REPORTED'] as const;

export type EarningsEventStatus = (typeof EarningsEventStatuses)[number];

/** Security of the earnings calendar, tracked via the watchlist or held. */
export interface EarningsSecurityDto {
  securityId: string;
  ticker: string;
  name: string;
  /** Missing if unknown. */
  isin?: string | null;
  /** Operating MIC of the exchange; missing if unknown. */
  exchangeOperatingMic?: string | null;
  /** Whether the security is on the watchlist. */
  watched: boolean;
  /** Whether the security is held today in any investment account. */
  owned: boolean;
}

/**
 * Announcement of the results of a fiscal period of a security. The amounts
 * are missing if the provider has no value; they are in the `currency`.
 */
export interface EarningsEventDto extends EarningsSecurityDto {
  id: string;
  /**
   * Label of the fiscal period, e.g. `Q3 2026`, if the provider tells the
   * fiscal quarter and year; missing otherwise.
   */
  fiscalPeriod?: string | null;
  fiscalYear?: number | null;
  /** Fiscal quarter, 1 to 4. */
  fiscalQuarter?: number | null;
  /** ISO 8601 date the fiscal period ends. */
  fiscalPeriodEnd?: string | null;
  /** ISO 8601 date of the announcement. */
  announcementDate: string;
  announcementTiming: EarningsAnnouncementTiming;
  status: EarningsEventStatus;
  estimatedEps?: number | null;
  reportedEps?: number | null;
  /** Reported minus estimated EPS. */
  surprise?: number | null;
  /** Surprise in percent of the estimate, e.g. `2.43` for +2.43 %. */
  surprisePercent?: number | null;
  /** Only provided by some providers, e.g. Eulerpool. */
  estimatedRevenue?: number | null;
  reportedRevenue?: number | null;
  /** ISO 4217 currency of the EPS and revenue; missing if unknown. */
  currency?: string | null;
}

/** Earnings events of the tracked securities within a date range. */
export interface EarningsCalendarDto {
  /** ISO 8601 date the range starts at, included. */
  from: string;
  /** ISO 8601 date the range ends at, included. */
  to: string;
  scope: EarningsScope;
  /**
   * Events ordered by announcement date, one per security and fiscal period.
   */
  events: EarningsEventDto[];
  /** Tracked securities of the scope without any stored earnings event. */
  securitiesWithoutData: EarningsSecurityDto[];
  /** Latest successful earnings synchronization; missing if never. */
  lastSuccessAt?: string | null;
}

export interface EarningsCalendarParams {
  /** ISO 8601 date; defaults to three months before today. */
  from?: string;
  /** ISO 8601 date; defaults to three months after today. */
  to?: string;
  /** Defaults to `ALL`. */
  scope?: EarningsScope;
}

export type EarningsSyncStatus =
  | 'RUNNING'
  | 'SUCCEEDED'
  | 'PARTIALLY_FAILED'
  | 'FAILED';

export type EarningsSyncTrigger = 'SCHEDULED' | 'MANUAL';

export interface EarningsSyncFailureDto {
  securityId: string;
  /** Missing if the security does not exist. */
  ticker?: string | null;
  message: string;
}

/**
 * Status and result of a run of the earnings synchronization of the tracked
 * securities.
 */
export interface EarningsSyncDto {
  status: EarningsSyncStatus;
  trigger: EarningsSyncTrigger;
  /** Id of the earnings data provider, e.g. `eulerpool`. */
  provider: string;
  /** Whether recently synchronized securities were synchronized again. */
  force: boolean;
  startedAt: string;
  finishedAt?: string | null;
  securities: number;
  succeeded: number;
  /** Synchronized within the refresh interval. */
  skipped: number;
  failed: number;
  created: number;
  updated: number;
  /** Latest successful synchronization of any security; missing if never. */
  lastSuccessAt?: string | null;
  /** Reason the run was stopped or failed as a whole. */
  error?: string | null;
  /** Failed securities; the number of entries is limited. */
  failures: EarningsSyncFailureDto[];
}

/**
 * Starts an earnings synchronization of the tracked securities. Without
 * `force`, securities synchronized within the refresh interval are skipped.
 */
export interface SyncEarningsDto {
  force?: boolean;
}
