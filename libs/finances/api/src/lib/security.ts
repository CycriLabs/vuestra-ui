import { AssetClass, AssetSubClass } from './asset-class';

export interface SecurityDto {
  id: string;
  ticker: string;
  name: string;
  exchangeOperatingMic?: string;
  countryCode?: string;
  currency: string;
  isin?: string;
  assetClass?: AssetClass;
  assetSubClass?: AssetSubClass;
  /**
   * Whether the logo is served by the public icon endpoint: true if stored, false
   * if there is none, null if not looked up yet (the endpoint looks it up).
   */
  hasIcon?: boolean | null;
  /** The latest recorded price in the currency of the security. */
  latestPrice?: number;
  /** The day of the latest recorded price, e.g. '2026-10-05'. */
  latestPriceDate?: string;
  creator: string;
  created: string;
  updated: string;
}

export interface CreateSecurityDto {
  ticker: string;
  name: string;
  exchangeOperatingMic?: string | null;
  countryCode?: string | null;
  currency: string;
  isin?: string | null;
  assetClass?: AssetClass | null;
  assetSubClass?: AssetSubClass | null;
}

export interface UpdateSecurityDto {
  name?: string;
  countryCode?: string | null;
  isin?: string | null;
  assetClass?: AssetClass | null;
  assetSubClass?: AssetSubClass | null;
}

export interface SecurityPriceDto {
  securityId: string;
  date: string;
  price: number;
  currency: string;
}

export interface SetSecurityPriceDto {
  date: string;
  price: number;
}

export interface SecurityQueryParams {
  /** Matches ticker, name and ISIN. */
  search?: string;
}

export interface PeriodParams {
  startDate?: string;
  endDate?: string;
}

export type SecurityPriceSyncStatus =
  | 'RUNNING'
  | 'SUCCEEDED'
  | 'COMPLETED_WITH_ERRORS'
  | 'FAILED';

export type SecurityPriceSyncTrigger = 'SCHEDULED' | 'MANUAL';

/** A security whose prices could not be synchronized. */
export interface SecurityPriceSyncFailureDto {
  securityId: string;
  ticker: string;
  message: string;
}

/** Status and result of a run of the security price synchronization. */
export interface SecurityPriceSyncDto {
  status: SecurityPriceSyncStatus;
  trigger: SecurityPriceSyncTrigger;
  startedAt: string;
  finishedAt?: string;
  /** Number of securities whose prices were synchronized. */
  succeeded: number;
  /** Number of securities whose prices could not be synchronized. */
  failed: number;
  /** End of the last run that succeeded. */
  lastSuccessAt?: string;
  failures: SecurityPriceSyncFailureDto[];
}

/**
 * Starts a synchronization of the prices of the given securities; without
 * ids, the securities on the watchlist are synchronized.
 */
export interface SyncSecurityPricesDto {
  securityIds?: string[];
}
