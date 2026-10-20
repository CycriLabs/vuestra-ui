import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { Dialog } from '@eam-js/components/dialog';
import { ToastService } from '@eam-js/components/toast';
import { ApiError, QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import { enUS } from '@eam-js/core/time';
import { SecurityDto, WatchlistDto } from '@eam-js/finances/api';
import { SECURITIES_KEYS } from '@eam-js/finances/data-access';
import { lastValueFrom, Observable, of, Subject, throwError } from 'rxjs';
import en from '../../../i18n/en.json';
import { AddToWatchlistDialog } from '../../add-to-watchlist-dialog';
import { MOCK_WATCHLIST_ENTRIES, WatchlistMockService } from './watchlist-mock';
import { priceState } from './watchlist-model';
import { WatchlistOverview } from './watchlist-overview';

const page = (extra: Partial<WatchlistDto> = {}): WatchlistDto => ({
  data: MOCK_WATCHLIST_ENTRIES,
  count: MOCK_WATCHLIST_ENTRIES.length,
  lastSuccessfulSyncAt: '2026-10-17T05:00:00Z',
  ...extra,
});

describe('priceState', () => {
  it('tells current, stale and unavailable prices apart', () => {
    const [sap, , , allianz, nestle] = MOCK_WATCHLIST_ENTRIES;

    expect(priceState(sap)).toBe('current');
    expect(priceState(allianz)).toBe('stale');
    expect(priceState(nestle)).toBe('unavailable');
  });
});

describe('WatchlistMockService', () => {
  let service: WatchlistMockService;

  const added = async (securityId: string) => {
    await lastValueFrom(service.add(securityId));
    const { data } = await lastValueFrom(service.read());
    return data.find(entry => entry.securityId === securityId);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    service = TestBed.inject(WatchlistMockService);
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('adds a security searched in the dialog without a price', async () => {
    const security: SecurityDto = {
      id: 'sec-1',
      ticker: 'MSFT',
      name: 'Microsoft',
      currency: 'USD',
      isin: 'US5949181045',
      creator: 'alice',
      created: '2026-10-16T17:00:00',
      updated: '2026-10-16T17:00:00',
    };
    TestBed.inject(QueryClient).setQueryData(SECURITIES_KEYS.search(''), {
      data: [security],
      meta: { count: 1, filterCount: 1, totalCount: 1 },
    });

    const entry = await added('sec-1');

    expect(entry?.security).toEqual({
      name: 'Microsoft',
      ticker: 'MSFT',
      isin: 'US5949181045',
      exchangeOperatingMic: undefined,
      currency: 'USD',
    });
    expect(entry?.price).toBeNull();
  });

  it('adds a placeholder for a security that was not searched', async () => {
    const entry = await added('sec-unknown');

    expect(entry?.security).toEqual({
      name: 'sec-unknown',
      ticker: 'sec-unknown',
      currency: 'EUR',
    });
  });
});

describe('WatchlistOverview', () => {
  let fixture: ComponentFixture<WatchlistOverview>;
  let element: HTMLElement;
  let service: {
    read: ReturnType<typeof vi.fn<() => Observable<WatchlistDto>>>;
    add: ReturnType<typeof vi.fn<(id: string) => Observable<void>>>;
    remove: ReturnType<typeof vi.fn<(id: string) => Observable<void>>>;
    synchronize: ReturnType<typeof vi.fn<() => Observable<void>>>;
  };
  let openDialog: ReturnType<typeof vi.fn>;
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
    service.read.mockImplementation(read);
    fixture = TestBed.createComponent(WatchlistOverview);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
  }

  beforeEach(async () => {
    service = {
      read: vi.fn(() => of(page())),
      add: vi.fn(() => of(undefined)),
      remove: vi.fn(() => of(undefined)),
      synchronize: vi.fn(() => of(undefined)),
    };
    openDialog = vi.fn();
    toast = { success: vi.fn(), error: vi.fn() };
    portal = document.createElement('div');
    portal.id = 'finances-shell-actions__portal';
    document.body.appendChild(portal);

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
        { provide: MAT_DATE_LOCALE, useValue: enUS },
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ToastService, useValue: toast },
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: WatchlistMockService, useValue: service },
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
    await render(() => of(page({ lastSuccessfulSyncAt: null })));

    expect(text()).toContain('The prices have not been synchronized yet.');
  });

  it('shows the loading state', async () => {
    const pending = new Subject<WatchlistDto>();
    service.read.mockReturnValue(pending);
    fixture = TestBed.createComponent(WatchlistOverview);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();

    expect(text()).toContain('Loading the watchlist…');
    expect(button('Synchronize prices').disabled).toBe(true);

    pending.next(page());
    pending.complete();
    await settle();

    expect(text()).toContain('SAP SE');
  });

  it('shows the empty state', async () => {
    await render(() => of(page({ data: [], count: 0 })));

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

    service.read.mockImplementation(() => of(page()));
    button('Retry').click();
    await settle();

    expect(text()).toContain('SAP SE');
  });

  it('synchronizes the prices and reloads the watchlist', async () => {
    await render(() => of(page()));
    const done = new Subject<void>();
    service.synchronize.mockReturnValue(done);

    button('Synchronize prices').click();
    // the running synchronization keeps the fixture from becoming stable
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(text()).toContain('Synchronizing prices…');
    });
    expect(button('Synchronize prices').disabled).toBe(true);

    service.read.mockImplementation(() =>
      of(page({ lastSuccessfulSyncAt: '2026-10-20T08:00:00Z' }))
    );
    done.next();
    done.complete();
    await settle();

    expect(text()).toContain('Prices synchronized');
    expect(text()).toContain('Last successful synchronization: Oct 20, 2026');
  });

  it('shows a failed synchronization', async () => {
    await render(() => of(page()));
    service.synchronize.mockReturnValue(
      throwError(() => new ApiError('Provider unavailable', 503))
    );

    button('Synchronize prices').click();
    await settle();

    expect(text()).toContain('Synchronization failed');
    expect(text()).toContain(
      'The prices could not be synchronized: Provider unavailable'
    );
    // the shown data is kept
    expect(text()).toContain('Last successful synchronization: Oct 17, 2026');
  });

  it('removes a security from the watchlist', async () => {
    await render(() => of(page()));
    service.read.mockImplementation(() =>
      of(page({ data: MOCK_WATCHLIST_ENTRIES.slice(1), count: 4 }))
    );

    button('Remove SAP from the watchlist').click();
    await settle();

    expect(service.remove).toHaveBeenCalledWith('mock-security-sap');
    expect(toast.success).toHaveBeenCalled();
    expect(text()).not.toContain('SAP SE');
  });

  it('adds the security selected in the dialog to the watchlist', async () => {
    await render(() =>
      of(page({ data: MOCK_WATCHLIST_ENTRIES.slice(1), count: 4 }))
    );
    openDialog.mockReturnValue({ closed: of('mock-security-sap') });
    service.read.mockImplementation(() => of(page()));

    button('Add security').click();
    await settle();

    expect(openDialog).toHaveBeenCalledWith(
      AddToWatchlistDialog,
      expect.objectContaining({
        data: {
          watchedIds: MOCK_WATCHLIST_ENTRIES.slice(1).map(
            entry => entry.securityId
          ),
        },
      })
    );
    expect(service.add).toHaveBeenCalledWith('mock-security-sap');
    expect(toast.success).toHaveBeenCalled();
    expect(text()).toContain('SAP SE');
  });

  it('adds nothing when the dialog is cancelled', async () => {
    await render(() => of(page()));
    openDialog.mockReturnValue({ closed: of(null) });

    button('Add security').click();
    await settle();

    expect(service.add).not.toHaveBeenCalled();
  });
});
