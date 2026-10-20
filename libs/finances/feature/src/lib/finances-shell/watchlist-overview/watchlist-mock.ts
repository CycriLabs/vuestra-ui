import { inject, Service } from '@angular/core';
import { WatchlistDto, WatchlistEntryDto } from '@eam-js/finances/api';
import { SecuritiesApiService } from '@eam-js/finances/data-access';
import { delay, map, Observable, of, tap } from 'rxjs';

/** Simulated latency of the mock requests. */
const LATENCY = 400;

// Sample data until the watchlist is attached to the API (CycriLabs/eam-js#468).

export const MOCK_WATCHLIST_ENTRIES: WatchlistEntryDto[] = [
  {
    id: 'mock-entry-sap',
    securityId: 'mock-security-sap',
    createdAt: '2026-10-01T08:00:00Z',
    security: {
      name: 'SAP SE',
      ticker: 'SAP',
      isin: 'DE0007164600',
      exchangeOperatingMic: 'XETR',
      currency: 'EUR',
    },
    price: {
      value: 241.35,
      currency: 'EUR',
      date: '2026-10-16',
      time: '2026-10-16T15:35:00Z',
      source: 'yfinance',
      stale: false,
    },
    lastSyncError: null,
  },
  {
    id: 'mock-entry-aapl',
    securityId: 'mock-security-aapl',
    createdAt: '2026-10-02T08:00:00Z',
    security: {
      name: 'Apple Inc.',
      ticker: 'AAPL',
      isin: 'US0378331005',
      exchangeOperatingMic: 'XNAS',
      currency: 'USD',
    },
    price: {
      value: 252.29,
      currency: 'USD',
      date: '2026-10-16',
      time: '2026-10-16T20:00:00Z',
      source: 'yfinance',
      stale: false,
    },
    lastSyncError: null,
  },
  {
    id: 'mock-entry-vwrl',
    securityId: 'mock-security-vwrl',
    createdAt: '2026-10-03T08:00:00Z',
    security: {
      name: 'Vanguard FTSE All-World UCITS ETF',
      ticker: 'VWRL',
      isin: 'IE00B3RBWM25',
      exchangeOperatingMic: 'XAMS',
      currency: 'EUR',
    },
    price: {
      value: 138.12,
      currency: 'EUR',
      date: '2026-10-15',
      time: null,
      source: 'manual',
      stale: false,
    },
    lastSyncError: null,
  },
  {
    id: 'mock-entry-alv',
    securityId: 'mock-security-alv',
    createdAt: '2026-10-04T08:00:00Z',
    security: {
      name: 'Allianz SE',
      ticker: 'ALV',
      isin: 'DE0008404005',
      exchangeOperatingMic: 'XETR',
      currency: 'EUR',
    },
    price: {
      value: 352.4,
      currency: 'EUR',
      date: '2026-10-02',
      time: '2026-10-02T15:35:00Z',
      source: 'yfinance',
      stale: true,
    },
    lastSyncError: 'No price received for ALV since 2026-10-02.',
  },
  {
    id: 'mock-entry-nestle',
    securityId: 'mock-security-nestle',
    createdAt: '2026-10-05T08:00:00Z',
    security: {
      name: 'Nestlé S.A.',
      ticker: 'NESN',
      isin: 'CH0038863350',
      exchangeOperatingMic: 'XSWX',
      currency: 'CHF',
    },
    price: null,
    lastSyncError: 'The market data provider does not know NESN.',
  },
];

/**
 * Serves the watchlist from sample data in memory, with the operations the
 * watchlist API will offer (CycriLabs/eam-js#456).
 */
@Service()
export class WatchlistMockService {
  private readonly securities = inject(SecuritiesApiService);
  private entries = [...MOCK_WATCHLIST_ENTRIES];
  private lastSuccessfulSyncAt: string | null = '2026-10-17T05:00:00Z';

  read(): Observable<WatchlistDto> {
    return of(undefined).pipe(
      delay(LATENCY),
      map(() => ({
        data: [...this.entries],
        count: this.entries.length,
        lastSuccessfulSyncAt: this.lastSuccessfulSyncAt,
      }))
    );
  }

  /** Adds the security without a price, as it is not synchronized yet. */
  add(securityId: string): Observable<void> {
    return this.securities.readOne(securityId).pipe(
      delay(LATENCY),
      map(({ name, ticker, isin, exchangeOperatingMic, currency }) => {
        this.entries = [
          ...this.entries,
          {
            id: `mock-entry-${securityId}`,
            securityId,
            createdAt: new Date().toISOString(),
            security: { name, ticker, isin, exchangeOperatingMic, currency },
            price: null,
            lastSyncError: null,
          },
        ];
      })
    );
  }

  remove(securityId: string): Observable<void> {
    return of(undefined).pipe(
      delay(LATENCY),
      tap(() => {
        this.entries = this.entries.filter(
          entry => entry.securityId !== securityId
        );
      })
    );
  }

  synchronize(): Observable<void> {
    return of(undefined).pipe(
      delay(LATENCY * 3),
      tap(() => {
        this.lastSuccessfulSyncAt = new Date().toISOString();
      })
    );
  }
}
