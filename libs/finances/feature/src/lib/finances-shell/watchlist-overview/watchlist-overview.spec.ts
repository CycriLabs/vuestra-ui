import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { ToastService } from '@vuestra/components/toast';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import {
  SecurityPriceSyncDto,
  WatchlistDto,
  WatchlistEntryDto,
  WatchlistGroupDto,
} from '@vuestra/finances/api';
import {
  SecuritiesApiService,
  WatchlistApiService,
} from '@vuestra/finances/data-access';
import { Observable, of, Subject, throwError } from 'rxjs';
import en from '../../../i18n/en.json';
import { AddToWatchlistDialog } from '../../add-to-watchlist-dialog';
import { priceState } from './watchlist-model';
import { WatchlistOverview } from './watchlist-overview';
import { WatchlistEntryGroupsDialog } from './watchlist-entry-groups-dialog';
import { WatchlistEntryNotesDialog } from './watchlist-entry-notes-dialog';
import { WatchlistGroupsDialog } from './watchlist-groups-dialog';
import { PRICE_SYNC_RUNNING_INTERVAL, WatchlistStore } from './watchlist.store';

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
    groupIds: [],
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
    groupIds: [],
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
    groupIds: [],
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
    groupIds: [],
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
    groupIds: [],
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
  groups: [],
  ...extra,
});

const GROUPS: WatchlistGroupDto[] = [
  {
    id: 'group-dividends',
    name: 'Dividend stocks',
    position: 0,
    entryCount: 2,
  },
  { id: 'group-growth', name: 'Growth', position: 1, entryCount: 1 },
  { id: 'group-turnaround', name: 'Turnaround', position: 2, entryCount: 0 },
];

/** SAP and Apple pay dividends, Apple is a growth stock as well. */
const GROUPED_ENTRIES: WatchlistEntryDto[] = ENTRIES.map(entry => ({
  ...entry,
  groupIds:
    entry.id === 'entry-sap'
      ? ['group-dividends']
      : entry.id === 'entry-aapl'
        ? ['group-dividends', 'group-growth']
        : [],
}));

const groupedPage = () => page(GROUPED_ENTRIES, { groups: GROUPS });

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
  let fixture: ComponentFixture<unknown>;
  let harness: RouterTestingHarness;
  let element: HTMLElement;
  let watchlistService: {
    read: ReturnType<typeof vi.fn<() => Observable<WatchlistDto>>>;
    deleteGroup: ReturnType<typeof vi.fn<(id: string) => Observable<void>>>;
    updateEntryGroups: ReturnType<
      typeof vi.fn<(id: string, payload: unknown) => Observable<unknown>>
    >;
    updateNotes: ReturnType<
      typeof vi.fn<(id: string, payload: unknown) => Observable<unknown>>
    >;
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

  const url = () => TestBed.inject(Router).url;
  const groupFilter = () =>
    element.querySelector<HTMLElement>('[data-test="group-filter"]');
  const groupOption = (label: string) =>
    Array.from(
      groupFilter()?.querySelectorAll<HTMLElement>('[role="radio"]') ?? []
    ).find(option => option.textContent?.trim().startsWith(label));
  const rowNames = () =>
    Array.from(element.querySelectorAll('tbody tr td:nth-child(2)'))
      .map(cell => cell.textContent?.trim())
      .filter(Boolean);

  /** Opens the overview without waiting for the watchlist. */
  async function open(path = '/watchlist') {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(path, WatchlistOverview);
    fixture = harness.fixture;
    element = harness.routeNativeElement as HTMLElement;
    portal = renderFeatureShellSlot('actions');
  }

  async function render(
    read: () => Observable<WatchlistDto>,
    path = '/watchlist'
  ) {
    watchlistService.read.mockImplementation(read);
    await open(path);
    await settleFixture(fixture);
  }

  beforeEach(async () => {
    watchlistService = {
      read: vi.fn(() => of(page())),
      add: vi.fn(() => of(undefined)),
      remove: vi.fn(() => of(undefined)),
      deleteGroup: vi.fn(() => of(undefined)),
      updateEntryGroups: vi.fn(() => of({})),
      updateNotes: vi.fn(() => of({})),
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
        provideRouter([{ path: 'watchlist', component: WatchlistOverview }]),
        provideFeatureShellSlotsTesting(),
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
    await open();
    // whenStable() would wait for the watchlist query, which is still loading
    fixture.detectChanges();

    expect(text()).toContain('Loading the watchlist…');
    expect(button('Synchronize prices').disabled).toBe(true);

    pending.next(page());
    pending.complete();
    await settleFixture(fixture);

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
    await settleFixture(fixture);

    expect(text()).toContain('SAP SE');
  });

  it('follows a started synchronization and reloads the entries once it finished', async () => {
    await render(() => of(page()));
    securitiesService.priceSyncStatus.mockReturnValue(of(run({})));

    button('Synchronize prices').click();
    await settleFixture(fixture);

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
    await settleFixture(fixture);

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
          status: 'PARTIALLY_FAILED',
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
    await settleFixture(fixture);

    expect(toast.error).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.sync-statuses.PARTIALLY_FAILED',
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

  it('shows a partly failed synchronization as a warning', async () => {
    securitiesService.priceSyncStatus.mockReturnValue(
      of(run({ status: 'PARTIALLY_FAILED', succeeded: 4, failed: 1 }))
    );
    await render(() => of(page()));

    const tag = element.querySelector('#watchlist-sync-state vx-tag');
    expect(tag?.textContent?.trim()).toBe('Prices partly synchronized');
    expect(tag?.classList).toContain('bg-(--tag-warning-background)');
  });

  it('shows a synchronization that could not be started as a toast', async () => {
    await render(() => of(page()));
    securitiesService.syncPrices.mockReturnValue(
      throwError(() => new ApiError('Provider unavailable', 503))
    );

    button('Synchronize prices').click();
    await settleFixture(fixture);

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
    await settleFixture(fixture);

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
    await settleFixture(fixture);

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
    await settleFixture(fixture);

    expect(watchlistService.remove).not.toHaveBeenCalled();
    expect(text()).toContain('SAP SE');
  });

  it('shows a removal that failed as a toast', async () => {
    await render(() => of(page()));
    watchlistService.remove.mockReturnValue(
      throwError(() => new ApiError('Not Found', 404))
    );

    button('Remove SAP from the watchlist').click();
    await settleFixture(fixture);

    expect(toast.error).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.errors.remove',
      message: 'Not Found',
    });
    expect(text()).toContain('SAP SE');
  });

  it('adds the security selected in the dialog to the watchlist', async () => {
    await render(() => of(page(ENTRIES.slice(1))));
    openDialog.mockReturnValue({
      closed: of({ securityId: 'security-sap', groupIds: [] }),
    });
    watchlistService.read.mockImplementation(() => of(page()));

    button('Add security').click();
    await settleFixture(fixture);

    expect(openDialog).toHaveBeenCalledWith(
      AddToWatchlistDialog,
      expect.objectContaining({
        data: {
          watchedIds: ENTRIES.slice(1).map(entry => entry.securityId),
          groups: [],
          groupIds: [],
        },
      })
    );
    expect(watchlistService.add).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { securityId: 'security-sap', groupIds: [] },
      })
    );
    expect(toast.success).toHaveBeenCalled();
    expect(text()).toContain('SAP SE');
  });

  it('adds nothing when the dialog is cancelled', async () => {
    await render(() => of(page()));
    openDialog.mockReturnValue({ closed: of(null) });

    button('Add security').click();
    await settleFixture(fixture);

    expect(watchlistService.add).not.toHaveBeenCalled();
  });

  describe('groups', () => {
    it('shows the groups with their number of securities and as column', async () => {
      await render(() => of(groupedPage()));

      expect(groupFilter()?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
        'All 5 Dividend stocks 2 Growth 1 Turnaround 0 Ungrouped 3'
      );
      expect(groupOption('All')?.getAttribute('aria-checked')).toBe('true');
      expect(text()).toContain('Groups');
      const appleRow = Array.from(element.querySelectorAll('tbody tr')).find(
        row => row.textContent?.includes('Apple Inc.')
      );
      expect(
        Array.from(appleRow?.querySelectorAll('vx-tag') ?? []).map(tag =>
          tag.textContent?.trim()
        )
      ).toEqual(['Dividend stocks', 'Growth']);
    });

    it('hides the filter and the column while there are no groups', async () => {
      await render(() => of(page()));

      expect(groupFilter()).toBeNull();
      expect(text()).not.toContain('Groups');
    });

    it('shows the securities of the selected group and keeps it in the URL', async () => {
      await render(() => of(groupedPage()));

      groupOption('Growth')?.click();
      await settleFixture(fixture);

      expect(url()).toBe('/watchlist?group=group-growth');
      expect(rowNames()).toEqual(['Apple Inc.']);

      groupOption('All')?.click();
      await settleFixture(fixture);

      expect(url()).toBe('/watchlist');
      expect(rowNames()).toHaveLength(5);
    });

    it('opens the group in the URL', async () => {
      await render(() => of(groupedPage()), '/watchlist?group=group-dividends');

      expect(groupOption('Dividend stocks')?.getAttribute('aria-checked')).toBe(
        'true'
      );
      expect(rowNames()).toEqual(['SAP SE', 'Apple Inc.']);
    });

    it('shows the ungrouped securities', async () => {
      await render(() => of(groupedPage()), '/watchlist?group=ungrouped');

      expect(rowNames()).toEqual([
        'Vanguard FTSE All-World UCITS ETF',
        'Allianz SE',
        'Nestlé S.A.',
      ]);
    });

    it('shows all securities for a group that does not exist', async () => {
      await render(() => of(groupedPage()), '/watchlist?group=group-deleted');

      expect(groupOption('All')?.getAttribute('aria-checked')).toBe('true');
      expect(rowNames()).toHaveLength(5);
    });

    it('shows an empty group with a way back to all securities', async () => {
      await render(
        () => of(groupedPage()),
        '/watchlist?group=group-turnaround'
      );

      expect(text()).toContain('No securities in this group');

      button('Show all securities').click();
      await settleFixture(fixture);

      expect(url()).toBe('/watchlist');
      expect(rowNames()).toHaveLength(5);
    });

    it('opens the groups dialog with the store of the overview', async () => {
      await render(() => of(groupedPage()));
      openDialog.mockReturnValue({ closed: of(undefined) });

      button('Manage groups').click();

      expect(openDialog).toHaveBeenCalledWith(
        WatchlistGroupsDialog,
        expect.objectContaining({ injector: expect.anything() })
      );
      const injector = openDialog.mock.calls[0][1].injector;
      expect(injector.get(WatchlistStore)).toBe(
        harness.routeDebugElement?.injector.get(WatchlistStore)
      );
    });

    it('shows all securities once the selected group was deleted', async () => {
      await render(() => of(groupedPage()), '/watchlist?group=group-growth');
      const store = harness.routeDebugElement?.injector.get(
        WatchlistStore
      ) as WatchlistStore;
      watchlistService.read.mockImplementation(() =>
        of(page(GROUPED_ENTRIES, { groups: [GROUPS[0], GROUPS[2]] }))
      );

      store.deleteGroupMutation.mutate(GROUPS[1]);
      await settleFixture(fixture);

      expect(watchlistService.deleteGroup).toHaveBeenCalledWith('group-growth');
      expect(url()).toBe('/watchlist');
      expect(rowNames()).toHaveLength(5);
    });

    it('edits the groups of a security', async () => {
      await render(() => of(groupedPage()));
      openDialog.mockReturnValue({ closed: of(['group-growth']) });
      watchlistService.read.mockImplementation(() => of(groupedPage()));

      button('Edit the groups of SAP').click();
      await settleFixture(fixture);

      expect(openDialog).toHaveBeenCalledWith(
        WatchlistEntryGroupsDialog,
        expect.objectContaining({
          data: {
            name: 'SAP SE',
            ticker: 'SAP',
            groups: GROUPS,
            groupIds: ['group-dividends'],
          },
        })
      );
      expect(watchlistService.updateEntryGroups).toHaveBeenCalledWith(
        'security-sap',
        expect.objectContaining({ data: { groupIds: ['group-growth'] } })
      );
      expect(toast.success).toHaveBeenCalledWith({
        message: 'finances.sec-watchlist.groups.assigned',
      });
    });

    it('keeps the groups of a security when the dialog is cancelled', async () => {
      await render(() => of(groupedPage()));
      openDialog.mockReturnValue({ closed: of(null) });

      button('Edit the groups of SAP').click();
      await settleFixture(fixture);

      expect(watchlistService.updateEntryGroups).not.toHaveBeenCalled();
    });

    it('shows groups that could not be saved as toast', async () => {
      await render(() => of(groupedPage()));
      openDialog.mockReturnValue({ closed: of([]) });
      watchlistService.updateEntryGroups.mockReturnValue(
        throwError(() => new ApiError('Not Found', 404))
      );

      button('Edit the groups of SAP').click();
      await settleFixture(fixture);

      expect(toast.error).toHaveBeenCalledWith({
        title: 'finances.sec-watchlist.groups.errors.assign',
        message: 'Not Found',
      });
    });

    it('offers no group action while there are no groups', async () => {
      await render(() => of(page()));

      expect(button('Edit the groups of SAP')).toBeUndefined();
    });

    it('adds a security to the group of the filter', async () => {
      await render(() => of(groupedPage()), '/watchlist?group=group-growth');
      openDialog.mockReturnValue({
        closed: of({ securityId: 'security-new', groupIds: ['group-growth'] }),
      });

      button('Add security').click();
      await settleFixture(fixture);

      expect(openDialog).toHaveBeenCalledWith(
        AddToWatchlistDialog,
        expect.objectContaining({
          data: expect.objectContaining({
            groups: GROUPS,
            groupIds: ['group-growth'],
          }),
        })
      );
      expect(watchlistService.add).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { securityId: 'security-new', groupIds: ['group-growth'] },
        })
      );
    });

    it('adds a security without group from the ungrouped securities', async () => {
      await render(() => of(groupedPage()), '/watchlist?group=ungrouped');
      openDialog.mockReturnValue({ closed: of(null) });

      button('Add security').click();

      expect(openDialog).toHaveBeenCalledWith(
        AddToWatchlistDialog,
        expect.objectContaining({
          data: expect.objectContaining({ groupIds: [] }),
        })
      );
    });
  });

  describe('notes', () => {
    const NOTE = 'Buy below 200 €.\nWait for the Q3 earnings.';
    const withNote = () =>
      page(
        ENTRIES.map(entry =>
          entry.id === 'entry-sap'
            ? { ...entry, notes: NOTE, notesUpdatedAt: '2026-11-10T18:30:00' }
            : entry
        )
      );
    const indicators = () =>
      element.querySelectorAll<HTMLElement>('[data-test="note-indicator"]');

    it('shows which securities have a note with its beginning', async () => {
      await render(() => of(withNote()));

      expect(indicators()).toHaveLength(1);
      expect(indicators()[0].getAttribute('aria-label')).toBe(
        'Note: Buy below 200 €. Wait for the Q3 earnings.'
      );
    });

    it('shortens long notes in the table', async () => {
      const long = `${'Long story. '.repeat(20)}End`;
      await render(() =>
        of(page([{ ...ENTRIES[0], notes: long, notesUpdatedAt: null }]))
      );

      const label = indicators()[0].getAttribute('aria-label') ?? '';
      expect(label.endsWith('…')).toBe(true);
      expect(label).not.toContain('End');
    });

    it('shows the full note and when it changed in the details', async () => {
      await render(() => of(withNote()));
      const toggles = element.querySelectorAll<HTMLButtonElement>(
        'button[aria-expanded]'
      );

      toggles[0].click();
      toggles[1].click();
      await fixture.whenStable();

      const notes = element.querySelectorAll('[data-test="note"]');
      expect(notes[0].querySelector('p')?.textContent?.trim()).toBe(NOTE);
      expect(notes[0].querySelector('p')?.className).toContain(
        'whitespace-pre-line'
      );
      expect(notes[0].textContent).toContain('Changed Nov 10, 2026');
      expect(notes[1].textContent).toContain('No note yet.');
    });

    it('saves a changed note', async () => {
      await render(() => of(withNote()));
      openDialog.mockReturnValue({
        closed: of({ notes: 'Buy below 180 €' }),
      });

      button('Edit the note of SAP').click();
      await settleFixture(fixture);

      expect(openDialog).toHaveBeenCalledWith(
        WatchlistEntryNotesDialog,
        expect.objectContaining({
          data: { name: 'SAP SE', ticker: 'SAP', notes: NOTE },
        })
      );
      expect(watchlistService.updateNotes).toHaveBeenCalledWith(
        'security-sap',
        expect.objectContaining({ data: { notes: 'Buy below 180 €' } })
      );
      expect(toast.success).toHaveBeenCalledWith({
        message: 'finances.sec-watchlist.notes.saved',
      });
    });

    it('adds a note to a security without one', async () => {
      await render(() => of(withNote()));
      openDialog.mockReturnValue({ closed: of({ notes: 'Watch the yield' }) });

      button('Add a note to AAPL').click();
      await settleFixture(fixture);

      expect(watchlistService.updateNotes).toHaveBeenCalledWith(
        'security-aapl',
        expect.objectContaining({ data: { notes: 'Watch the yield' } })
      );
    });

    it('clears a note', async () => {
      await render(() => of(withNote()));
      openDialog.mockReturnValue({ closed: of({ notes: null }) });

      button('Edit the note of SAP').click();
      await settleFixture(fixture);

      expect(watchlistService.updateNotes).toHaveBeenCalledWith(
        'security-sap',
        expect.objectContaining({ data: { notes: null } })
      );
      expect(toast.success).toHaveBeenCalledWith({
        message: 'finances.sec-watchlist.notes.cleared',
      });
    });

    it('saves nothing for an unchanged or cancelled note', async () => {
      await render(() => of(withNote()));
      openDialog.mockReturnValueOnce({ closed: of({ notes: NOTE }) });
      openDialog.mockReturnValueOnce({ closed: of(null) });

      button('Edit the note of SAP').click();
      button('Add a note to AAPL').click();
      await settleFixture(fixture);

      expect(watchlistService.updateNotes).not.toHaveBeenCalled();
    });

    it('shows a note that could not be saved as toast', async () => {
      await render(() => of(withNote()));
      openDialog.mockReturnValue({ closed: of({ notes: 'x' }) });
      watchlistService.updateNotes.mockReturnValue(
        throwError(() => new ApiError('Bad Request', 400))
      );

      button('Edit the note of SAP').click();
      await settleFixture(fixture);

      expect(toast.error).toHaveBeenCalledWith({
        title: 'finances.sec-watchlist.notes.errors.save',
        message: 'Bad Request',
      });
    });
  });
});
