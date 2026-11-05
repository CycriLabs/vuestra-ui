import { CollectionDto } from '@vuestra/backend/api';

/** The watched security, as embedded in a watchlist entry. */
export interface WatchlistSecurityDto {
  name: string;
  ticker: string;
  isin?: string | null;
  exchangeOperatingMic?: string | null;
  currency: string;
}

/** The latest known price of a watched security. */
export interface WatchlistPriceDto {
  value: number;
  currency: string;
  /** The day of the price, e.g. '2026-10-16'. */
  date: string;
  /** ISO instant of the price, if known. */
  time?: string | null;
  /** The market data provider, e.g. 'yfinance'. */
  source: string;
  /** Whether the price date is older than the configured number of days. */
  stale: boolean;
}

/**
 * Key figures of a watched security. Map-like, so further figures can be
 * added by the backend without breaking clients.
 */
export interface WatchlistKeyFiguresDto {
  marketCap?: number | null;
  trailingPe?: number | null;
  priceToBook?: number | null;
  /** Fraction, 0.0101 = 1.01 %. */
  dividendYield?: number | null;
  trailingEps?: number | null;
  currency?: string | null;
  /** ISO instant the figures were retrieved at. */
  retrievedAt?: string | null;
  [figure: string]: number | string | null | undefined;
}

export interface WatchlistEntryDto {
  id: string;
  securityId: string;
  security: WatchlistSecurityDto;
  createdAt: string;
  /** `null` when unknown. */
  price?: WatchlistPriceDto | null;
  /** `null` when unknown. */
  keyFigures?: WatchlistKeyFiguresDto | null;
  /** The error of the last failed market data sync of the entry, if any. */
  lastSyncError?: string | null;
}

export interface WatchlistDto extends CollectionDto<WatchlistEntryDto> {
  /** ISO instant of the last successful market data sync, if any. */
  lastSuccessfulSyncAt?: string | null;
}

export interface AddWatchlistEntryDto {
  securityId: string;
}
