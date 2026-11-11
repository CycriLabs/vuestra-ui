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
  /** Ids of the groups of the entry in the order of the groups; empty if none. */
  groupIds: string[];
  /** Free-text note, e.g. why the security is watched; `null` if none. */
  notes?: string | null;
  /** ISO date-time the note was last changed; `null` if there is no note. */
  notesUpdatedAt?: string | null;
}

/** Maximum length of the note of a watchlist entry. */
export const WATCHLIST_NOTES_MAX_LENGTH = 2000;

/** A named group that organizes the watchlist, e.g. "Dividend stocks". */
export interface WatchlistGroupDto {
  id: string;
  name: string;
  /** Position of the group among all groups, starting at 0. */
  position: number;
  /** Number of watched securities in the group. */
  entryCount: number;
}

export interface WatchlistDto extends CollectionDto<WatchlistEntryDto> {
  /** ISO instant of the last successful market data sync, if any. */
  lastSuccessfulSyncAt?: string | null;
  /** All groups, ordered by their position. */
  groups: WatchlistGroupDto[];
}

export interface AddWatchlistEntryDto {
  securityId: string;
  /** Groups of a newly watched security; ignored if it is already watched. */
  groupIds?: string[];
  /** Note of a newly watched security; ignored if it is already watched. */
  notes?: string | null;
}

export interface UpdateWatchlistEntryNotesDto {
  /** The new note; it is trimmed, and `null` or a blank note clears it. */
  notes: string | null;
}

export interface CreateWatchlistGroupDto {
  name: string;
}

export interface UpdateWatchlistGroupDto {
  name: string;
}

export interface ReorderWatchlistGroupsDto {
  /** Ids of all groups in their new order. */
  groupIds: string[];
}

export interface UpdateWatchlistEntryGroupsDto {
  /** The new groups of the entry; empty to leave it ungrouped. */
  groupIds: string[];
}
