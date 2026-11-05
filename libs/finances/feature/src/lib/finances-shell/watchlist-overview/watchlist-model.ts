import { WatchlistEntryDto } from '@vuestra/finances/api';

export type PriceState = 'current' | 'stale' | 'unavailable';

export function priceState(entry: WatchlistEntryDto): PriceState {
  if (!entry.price) {
    return 'unavailable';
  }
  return entry.price.stale ? 'stale' : 'current';
}
