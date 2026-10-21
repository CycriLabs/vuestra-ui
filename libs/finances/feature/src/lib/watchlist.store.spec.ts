import { HttpTestingController } from '@angular/common/http/testing';
import { Injector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToastService } from '@eam-js/components/toast';
import { QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { WatchlistDto } from '@eam-js/finances/api';
import en from '../i18n/en.json';
import { WatchlistStore } from './watchlist.store';

const QUERY_URL =
  'https://api.cycrilabs.com/api/business/query/accounting/watchlist';
const COMMAND_URL =
  'https://api.cycrilabs.com/api/business/command/accounting/watchlist';

const watchlist = (...securityIds: string[]): WatchlistDto => ({
  data: securityIds.map(securityId => ({
    id: `entry-${securityId}`,
    securityId,
    security: { name: securityId, ticker: securityId, currency: 'USD' },
    createdAt: '2026-10-16T17:00:00Z',
  })),
  meta: {
    count: securityIds.length,
    filterCount: securityIds.length,
    totalCount: securityIds.length,
  },
});

describe('WatchlistStore', () => {
  let store: WatchlistStore;
  let httpController: HttpTestingController;
  let toastError: ReturnType<typeof vi.fn>;

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
  }

  async function flushWatchlist(dto: WatchlistDto) {
    const request = await vi.waitFor(() => httpController.expectOne(QUERY_URL));
    request.flush(dto);
    await settle();
  }

  beforeEach(async () => {
    toastError = vi.fn();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        { provide: ToastService, useValue: { error: toastError } },
      ],
    });

    httpController = TestBed.inject(HttpTestingController);
    store = runInInjectionContext(
      TestBed.inject(Injector),
      () => new WatchlistStore()
    );
    TestBed.tick();
    await flushWatchlist(watchlist('sec-1'));
  });

  afterEach(() => httpController.verify());

  it('loads the ids of the watched securities', () => {
    expect([...store.watchedIds()]).toEqual(['sec-1']);
  });

  it('adds an unwatched security and reloads the watchlist', async () => {
    const toggled = store.toggle('sec-2');

    expect(store.watchedIds().has('sec-2')).toBe(true);
    const request = httpController.expectOne(COMMAND_URL);
    expect(request.request.method).toBe('POST');
    expect(request.request.body.data).toEqual({ securityId: 'sec-2' });
    request.flush(null);
    await flushWatchlist(watchlist('sec-1', 'sec-2'));
    await toggled;

    expect([...store.watchedIds()]).toEqual(['sec-1', 'sec-2']);
  });

  it('removes a watched security', async () => {
    const toggled = store.toggle('sec-1');

    expect(store.watchedIds().has('sec-1')).toBe(false);
    const request = httpController.expectOne(`${COMMAND_URL}/sec-1`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
    await flushWatchlist(watchlist());
    await toggled;

    expect(store.watchedIds().size).toBe(0);
  });

  it('reverts the toggle and shows an error if it fails', async () => {
    const toggled = store.toggle('sec-2');

    httpController
      .expectOne(COMMAND_URL)
      .flush('failed', { status: 500, statusText: 'Server Error' });
    await toggled;

    expect(store.watchedIds().has('sec-2')).toBe(false);
    expect(toastError).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'finances.errors.update-watchlist',
      })
    );
  });

  it('ignores toggles of a security while its toggle is in flight', async () => {
    const toggled = store.toggle('sec-2');
    await store.toggle('sec-2');

    expect(store.watchedIds().has('sec-2')).toBe(true);
    httpController.expectOne(COMMAND_URL).flush(null);
    await flushWatchlist(watchlist('sec-1', 'sec-2'));
    await toggled;

    expect([...store.watchedIds()]).toEqual(['sec-1', 'sec-2']);
  });

  it('ignores toggles until the watchlist is loaded', async () => {
    const reset = TestBed.inject(QueryClient).resetQueries();
    const request = await vi.waitFor(() => httpController.expectOne(QUERY_URL));
    await vi.waitFor(() => expect(store.query.isPending()).toBe(true));

    await store.toggle('sec-1');

    httpController.expectNone(`${COMMAND_URL}/sec-1`);
    request.flush(watchlist('sec-1'));
    await reset;
    await vi.waitFor(() => expect([...store.watchedIds()]).toEqual(['sec-1']));
  });
});
