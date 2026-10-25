import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@eam-js/components/feature-shell-container/testing';
import { ToastService } from '@eam-js/components/toast';
import { ApiError, QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import { enUS } from '@eam-js/core/time';
import {
  SecurityPriceSyncDto,
  WatchlistDto,
  WatchlistEntryDto,
} from '@eam-js/finances/api';
import {
  SecuritiesApiService,
  WatchlistApiService,
} from '@eam-js/finances/data-access';
import { Observable, of, Subject, throwError } from 'rxjs';
import en from '../../../i18n/en.json';
import { AddToWatchlistDialog } from '../../add-to-watchlist-dialog';
import { priceState } from './watchlist-model';
import { WatchlistOverview } from './watchlist-overview';
import { PRICE_SYNC_RUNNING_INTERVAL } from './watchlist.store';

const ENTRIES: WatchlistEntryDto[] = [
  {
    id: 'entry-sap',
    securityId: 'security-sap',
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
    keyFigures: {
      marketCap: 281_600_000_000,
      trailingPe: 41.27,
      priceToBook: 6.92,
      dividendYield: 0.0097,
      trailingEps: 5.85,
      currency: 'EUR',
      retrievedAt: '2026-10-17T05:00:00Z',
    },
    lastSyncError: null,
  },
  {
    id: 'entry-aapl',
    securityId: 'security-aapl',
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
    keyFigures: {
      marketCap: 3_745_000_000_000,
      trailingPe: 38.33,
      priceToBook: 56.41,
      dividendYield: 0.0041,
      trailingEps: 6.58,
      currency: 'USD',
      retrievedAt: '2026-10-17T05:00:00Z',
    },
    lastSyncError: null,
  },
  {
    id: 'entry-vwrl',
    securityId: 'security-vwrl',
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
    // funds have no earnings or book value
    keyFigures: {
      marketCap: null,
      trailingPe: null,
      priceToBook: null,
      dividendYield: 0.0158,
      trailingEps: null,
      currency: 'EUR',
      retrievedAt: '2026-10-17T05:00:00Z',
    },
    lastSyncError: null,
  },
  {
    id: 'entry-alv',
    securityId: 'security-alv',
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
    keyFigures: {
      marketCap: 135_900_000_000,
      trailingPe: 13.48,
      priceToBook: 2.27,
      dividendYield: 0.0435,
      trailingEps: 26.14,
      currency: 'EUR',
      retrievedAt: '2026-10-02T05:00:00Z',
    },
    lastSyncError: 'No price received for ALV since 2026-10-02.',
  },
  {
    id: 'entry-nestle',
    securityId: 'security-nestle',
    createdAt: '2026-10-05T08:00:00Z',
    security: {
      name: 'Nestlé S.A.',
      ticker: 'NESN',
      isin: 'CH0038863350',
      exchangeOperatingMic: 'XSWX',
      currency: 'CHF',
    },
    price: null,
    keyFigures: null,
    lastSyncError: 'The market data provider does not know NESN.',
  },
];

const page = (
  data: WatchlistEntryDto[] = ENTRIES,
  extra: Partial<WatchlistDto> = {}
): WatchlistDto => ({
  data,
  meta: {
    count: data.length,
    filterCount: data.length,
    totalCount: data.length,
  },
  lastSuccessfulSyncAt: '2026-10-17T05:00:00Z',
  ...extra,
});

const run = (extra: Partial<SecurityPriceSyncDto>): SecurityPriceSyncDto => ({
  status: 'RUNNING',
  trigger: 'MANUAL',
  startedAt: '2026-10-20T08:00:00Z',
  succeeded: 0,
  failed: 0,
  failures: [],
  ...extra,
});

describe('priceState', () => {
  it('tells current, stale and unavailable prices apart', () => {
    const [sap, , , allianz, nestle] = ENTRIES;

    expect(priceState(sap)).toBe('current');
    expect(priceState(allianz)).toBe('stale');
    expect(priceState(nestle)).toBe('unavailable');
  });
});

describe('WatchlistOverview', () => {
  let fixture: ComponentFixture<WatchlistOverview>;
  let element: HTMLElement;
  let watchlistService: {
    read: ReturnType<typeof vi.fn<() => Observable<WatchlistDto>>>;
    add: ReturnType<typeof vi.fn<(payload: unknown) => Observable<void>>>;
    remove: ReturnType<typeof vi.fn<(id: string) => Observable<void>>>;
  };
  let securitiesService: {
    priceSyncStatus: ReturnType<
      typeof vi.fn<() => Observable<SecurityPriceSyncDto | null>>
    >;
    syncPrices: ReturnType<
      typeof vi.fn<() => Observable<SecurityPriceSyncDto>>
    >;
  };
  let openDialog: ReturnType<typeof vi.fn>;
  let confirm: ReturnType<typeof vi.fn>;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };
  let portal: HTMLElement;

  const text = () =>
    `${portal.textContent} ${element.textContent}`.replace(/\s+/g, ' ');
  const button = (label: string) =>
    Array.from(document.querySelectorAll('button')).find(
      candidate =>
        candidate.textContent?.trim().endsWith(label) ||
        candidate.getAttribute('aria-label') === label
    ) as HTMLButtonElement;

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => {
      expect(queryClient.isFetching() + queryClient.isMutating()).toBe(0);
    });
    await fixture.whenStable();
  }

  async function render(read: () => Observable<WatchlistDto>) {
    watchlistService.read.mockImplementation(read);
    fixture = TestBed.createComponent(WatchlistOverview);
    element = fixture.nativeElement;
    fixture.detectChanges();
    portal = renderFeatureShellSlot('actions');
    await settle();
  }

  beforeEach(async () => {
    watchlistService = {
      read: vi.fn(() => of(page())),
      add: vi.fn(() => of(undefined)),
      remove: vi.fn(() => of(undefined)),
    };
    securitiesService = {
      priceSyncStatus: vi.fn(() => of(null)),
      syncPrices: vi.fn(() => of(run({}))),
    };
    openDialog = vi.fn();
    confirm = vi.fn(() => of(true));
    toast = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [
        WatchlistOverview,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        { provide: MAT_DATE_LOCALE, useValue: enUS },
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ToastService, useValue: toast },
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: WatchlistApiService, useValue: watchlistService },
        { provide: SecuritiesApiService, useValue: securitiesService },
      ],
    }).compileComponents();
  });

  afterEach(() => portal.remove());

  it('shows the securities with their latest prices', async () => {
    await render(() => of(page()));

    expect(text()).toContain('SAP SE');
    expect(text()).toContain('DE0007164600');
    expect(text()).toContain('€241.35');
    expect(text()).toContain('$252.29');
    expect(text()).toContain('Oct 16, 2026');
    expect(text()).toContain('Outdated');
    expect(text()).toContain('No price available');
  });

  it('expands a row to the key figures of the security', async () => {
    await render(() => of(page()));
    const toggles = element.querySelectorAll<HTMLButtonElement>(
      'button[aria-expanded]'
    );
    expect(text()).not.toContain('Market cap');

    toggles[0].click();
    await fixture.whenStable();

    expect(toggles[0].getAttribute('aria-expanded')).toBe('true');
    const details = element.querySelector('security-key-figures');
    expect(details?.textContent).toContain('€281.6B');
    expect(details?.textContent).toContain('41.27');
    expect(details?.textContent).toContain('0.97%');
    expect(text()).not.toContain('The last synchronization failed');
  });

  it('shows the last sync error in the details of a row', async () => {
    await render(() => of(page()));
    const toggles = element.querySelectorAll<HTMLButtonElement>(
      'button[aria-expanded]'
    );

    toggles[3].click();
    toggles[4].click();
    await fixture.whenStable();

    expect(element.querySelectorAll('security-key-figures')).toHaveLength(1);
    expect(text()).toContain(
      'The last synchronization failed: No price received for ALV since 2026-10-02.'
    );
    expect(text()).toContain('No key figures available yet');
    expect(text()).toContain(
      'The last synchronization failed: The market data provider does not know NESN.'
    );
  });

  it('shows the last successful synchronization apart from the price dates', async () => {
    await render(() => of(page()));

    const header = element.querySelector('#watchlist-sync-state');
    expect(header?.textContent).toContain(
      'Last successful synchronization: Oct 17, 2026'
    );
    expect(header?.textContent).not.toContain('Oct 16, 2026');
  });

  it('tells when the prices were never synchronized', async () => {
    await render(() => of(page(ENTRIES, { lastSuccessfulSyncAt: null })));

    expect(text()).toContain('The prices have not been synchronized yet.');
  });

  it('shows the loading state', async () => {
    const pending = new Subject<WatchlistDto>();
    watchlistService.read.mockReturnValue(pending);
    fixture = TestBed.createComponent(WatchlistOverview);
    element = fixture.nativeElement;
    fixture.detectChanges();
    portal = renderFeatureShellSlot('actions');
    await fixture.whenStable();

    expect(text()).toContain('Loading the watchlist…');
    expect(button('Synchronize prices').disabled).toBe(true);

    pending.next(page());
    pending.complete();
    await settle();

    expect(text()).toContain('SAP SE');
  });

  it('shows the empty state', async () => {
    await render(() => of(page([])));

    expect(text()).toContain('No securities on the watchlist');
    expect(button('Synchronize prices').disabled).toBe(true);
  });

  it('shows an error with a retry when the watchlist cannot be loaded', async () => {
    await render(() =>
      throwError(() => new ApiError('Internal Server Error', 500))
    );

    expect(text()).toContain(
      'The watchlist could not be loaded: Internal Server Error'
    );

    watchlistService.read.mockImplementation(() => of(page()));
    button('Retry').click();
    await settle();

    expect(text()).toContain('SAP SE');
  });

  it('follows a started synchronization and reloads the entries once it finished', async () => {
    await render(() => of(page()));
    securitiesService.priceSyncStatus.mockReturnValue(of(run({})));

    button('Synchronize prices').click();
    await settle();

    expect(securitiesService.syncPrices).toHaveBeenCalledWith();
    expect(text()).toContain('Synchronizing prices…');
    expect(button('Synchronize prices').disabled).toBe(true);

    watchlistService.read.mockImplementation(() =>
      of(page(ENTRIES, { lastSuccessfulSyncAt: '2026-10-20T08:00:05Z' }))
    );
    securitiesService.priceSyncStatus.mockReturnValue(
      of(
        run({
          status: 'SUCCEEDED',
          finishedAt: '2026-10-20T08:00:05Z',
          succeeded: 5,
        })
      )
    );
    // the status is read again while the run is running
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalled(), {
      timeout: PRICE_SYNC_RUNNING_INTERVAL * 2,
    });
    await settle();

    expect(toast.success).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'finances.sec-watchlist.sync-statuses.SUCCEEDED',
        params: { synchronized: 5, failed: 0 },
      })
    );
    expect(text()).toContain('Prices synchronized');
    expect(text()).toContain('Last successful synchronization: Oct 20, 2026');
    expect(button('Synchronize prices').disabled).toBe(false);
  });

  it('blocks a new synchronization while one runs', async () => {
    securitiesService.priceSyncStatus.mockReturnValue(of(run({})));
    await render(() => of(page()));

    expect(text()).toContain('Synchronizing prices…');
    expect(button('Synchronize prices').disabled).toBe(true);
  });

  it('shows the failures of a synchronization as a toast and keeps the shown data', async () => {
    await render(() => of(page()));
    securitiesService.priceSyncStatus.mockReturnValue(
      of(
        run({
          status: 'COMPLETED_WITH_ERRORS',
          finishedAt: '2026-10-20T08:00:05Z',
          succeeded: 4,
          failed: 1,
          failures: [
            {
              securityId: 'security-nestle',
              ticker: 'NESN',
              message: 'The market data provider does not know NESN.',
            },
          ],
        })
      )
    );

    button('Synchronize prices').click();
    await settle();

    expect(toast.error).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.sync-statuses.COMPLETED_WITH_ERRORS',
      message: 'finances.sec-watchlist.sync-failures',
      params: {
        synchronized: 4,
        failed: 1,
        failures: 'NESN: The market data provider does not know NESN.',
      },
    });
    expect(text()).toContain('Prices partly synchronized');
    expect(text()).toContain('SAP SE');
    expect(text()).toContain('Last successful synchronization: Oct 17, 2026');
  });

  it('shows a synchronization that could not be started as a toast', async () => {
    await render(() => of(page()));
    securitiesService.syncPrices.mockReturnValue(
      throwError(() => new ApiError('Provider unavailable', 503))
    );

    button('Synchronize prices').click();
    await settle();

    expect(toast.error).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.errors.sync-start',
      message: 'Provider unavailable',
    });
    // the shown data is kept
    expect(text()).toContain('SAP SE');
    expect(text()).toContain('Last successful synchronization: Oct 17, 2026');
    expect(button('Synchronize prices').disabled).toBe(false);
  });

  it('shows a status that cannot be read on load as a toast and keeps the shown data', async () => {
    securitiesService.priceSyncStatus.mockReturnValue(
      throwError(() => new ApiError('Internal Server Error', 500))
    );
    await render(() => of(page()));

    expect(toast.error).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.errors.sync-status',
      message: 'Internal Server Error',
    });
    expect(text()).toContain('SAP SE');
    expect(button('Synchronize prices').disabled).toBe(false);
  });

  it('stops following a run whose status cannot be read and shows a toast', async () => {
    await render(() => of(page()));
    securitiesService.priceSyncStatus.mockReturnValue(
      throwError(() => new ApiError('Gateway Timeout', 504))
    );

    button('Synchronize prices').click();
    await settle();

    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.errors.sync-status',
      message: 'Gateway Timeout',
    });
    expect(text()).toContain('SAP SE');
    expect(button('Synchronize prices').disabled).toBe(false);
    expect(element.querySelector('#watchlist-sync-state .animate-spin')).toBe(
      null
    );
    expect(text()).not.toContain('Synchronizing prices…');

    await new Promise(resolve =>
      setTimeout(resolve, PRICE_SYNC_RUNNING_INTERVAL * 1.5)
    );
    expect(securitiesService.priceSyncStatus).toHaveBeenCalledTimes(2);
    expect(toast.error).toHaveBeenCalledTimes(1);
  });

  it('reports no run that finished before the page was opened', async () => {
    securitiesService.priceSyncStatus.mockReturnValue(
      of(run({ status: 'FAILED', finishedAt: '2026-10-20T08:00:05Z' }))
    );
    await render(() => of(page()));

    expect(text()).toContain('Synchronization failed');
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('removes a security from the watchlist after confirmation', async () => {
    await render(() => of(page()));
    watchlistService.read.mockImplementation(() => of(page(ENTRIES.slice(1))));

    button('Remove SAP from the watchlist').click();
    await settle();

    expect(confirm).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.remove-title',
      message: 'finances.sec-watchlist.remove-message',
      params: { name: 'SAP SE', ticker: 'SAP' },
    });
    expect(watchlistService.remove).toHaveBeenCalledWith('security-sap');
    expect(toast.success).toHaveBeenCalled();
    expect(text()).not.toContain('SAP SE');
  });

  it('keeps a security when the removal is not confirmed', async () => {
    await render(() => of(page()));
    confirm.mockReturnValue(of(false));

    button('Remove SAP from the watchlist').click();
    await settle();

    expect(watchlistService.remove).not.toHaveBeenCalled();
    expect(text()).toContain('SAP SE');
  });

  it('shows a removal that failed as a toast', async () => {
    await render(() => of(page()));
    watchlistService.remove.mockReturnValue(
      throwError(() => new ApiError('Not Found', 404))
    );

    button('Remove SAP from the watchlist').click();
    await settle();

    expect(toast.error).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.errors.remove',
      message: 'Not Found',
    });
    expect(text()).toContain('SAP SE');
  });

  it('adds the security selected in the dialog to the watchlist', async () => {
    await render(() => of(page(ENTRIES.slice(1))));
    openDialog.mockReturnValue({ closed: of('security-sap') });
    watchlistService.read.mockImplementation(() => of(page()));

    button('Add security').click();
    await settle();

    expect(openDialog).toHaveBeenCalledWith(
      AddToWatchlistDialog,
      expect.objectContaining({
        data: {
          watchedIds: ENTRIES.slice(1).map(entry => entry.securityId),
        },
      })
    );
    expect(watchlistService.add).toHaveBeenCalledWith(
      expect.objectContaining({ data: { securityId: 'security-sap' } })
    );
    expect(toast.success).toHaveBeenCalled();
    expect(text()).toContain('SAP SE');
  });

  it('adds nothing when the dialog is cancelled', async () => {
    await render(() => of(page()));
    openDialog.mockReturnValue({ closed: of(null) });

    button('Add security').click();
    await settle();

    expect(watchlistService.add).not.toHaveBeenCalled();
  });
});
