/*
 * View model of the watchlist, shaped like the response of `GET /watchlist`
 * (CycriLabs/vuestra#79). Replaced by the types of `@eam-js/finances/api` once
 * they exist (CycriLabs/eam-js#456).
 */

export interface WatchlistSecurity {
  name: string;
  ticker: string;
  isin?: string | null;
  exchangeOperatingMic?: string | null;
  currency: string;
}

export interface WatchlistPrice {
  value: number;
  currency: string;
  /** The day of the price, e.g. '2026-10-16'. */
  date: string;
  /** The instant of the price, if known, e.g. '2026-10-16T15:35:00Z'. */
  time?: string | null;
  source: string;
  /** Whether the price date is older than the configured number of days. */
  stale: boolean;
}

export interface WatchlistEntry {
  id: string;
  securityId: string;
  createdAt: string;
  security: WatchlistSecurity;
  /** The latest price; `null` if none is known. */
  price: WatchlistPrice | null;
  lastSyncError: string | null;
}

export interface WatchlistPage {
  data: WatchlistEntry[];
  count: number;
  /** End of the last successful price synchronization; `null` if none. */
  lastSuccessfulSyncAt: string | null;
}

export type PriceState = 'current' | 'stale' | 'unavailable';

export function priceState(entry: WatchlistEntry): PriceState {
  if (!entry.price) {
    return 'unavailable';
  }
  return entry.price.stale ? 'stale' : 'current';
}
