import { HttpRequest } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  expectRequest,
  provideHttpTesting,
  settleQueries,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { CategoryDto } from '@vuestra/finances/api';
import { TransactionsStore } from './transactions.store';

const API = 'https://api.cycrilabs.com/api/business/query/accounting';

const category = (extra: Partial<CategoryDto>): CategoryDto => ({
  id: 'food',
  name: 'food_and_drink',
  color: '#000000',
  icon: 'restaurant',
  classification: 'EXPENSE',
  creator: 'alice',
  created: '2026-01-01T00:00:00',
  updated: '2026-01-01T00:00:00',
  ...extra,
});

@Component({ template: '', providers: [TransactionsStore] })
class Page {
  readonly store = inject(TransactionsStore);
}

/** The query parameters of the request to `path`. */
function params(path: string) {
  return expectRequest(
    (request: HttpRequest<unknown>) => request.url === `${API}/${path}`
  ).then(request => {
    const query = new URL(request.request.urlWithParams).searchParams;
    request.flush(
      path === 'transactions'
        ? { data: [], meta: { count: 0, filterCount: 0, totalCount: 0 } }
        : {}
    );
    return query;
  });
}

describe('TransactionsStore', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 15, 12));
  });

  afterEach(() => vi.useRealTimers());

  async function create(url: string) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              finances: {
                category: {
                  uncategorized: 'Uncategorized',
                  food_and_drink: 'Food and Drink',
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([{ path: 'transactions', component: Page }]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(url, Page);
    return page.store;
  }

  it('shows the transactions of the current quarter by default', async () => {
    const store = await create('/transactions');

    const query = await params('transactions');

    expect(query.get('startDate')).toBe('2026-10-01T00:00:00');
    // the server takes the transactions before the end
    expect(query.get('endDate')).toBe('2027-01-01T00:00:00');
    expect(query.has('description')).toBe(false);
    expect(query.has('category')).toBe(false);
    expect(store.filters.active()).toBe(false);
  });

  it('requests the filters of the query parameters', async () => {
    await create(
      '/transactions?description=rent&category=uncategorized,food&issued=2026-11-01..2026-11-12'
    );

    const query = await params('transactions');

    expect(query.get('description')).toBe('rent');
    expect(query.getAll('category')).toEqual(['uncategorized', 'food']);
    expect(query.get('startDate')).toBe('2026-11-01T00:00:00');
    expect(query.get('endDate')).toBe('2026-11-13T00:00:00');
  });

  it('offers the translated categories under their parents', async () => {
    const store = await create('/transactions');
    const categories = await expectRequest(
      (request: HttpRequest<unknown>) => request.url === `${API}/categories`
    );
    categories.flush({
      data: [
        category({ id: 'food' }),
        category({ id: 'cafe', name: 'Cafés', parentId: 'food' }),
      ],
      meta: { count: 2, filterCount: 2, totalCount: 2 },
    });
    await params('transactions');
    await params('transactions/totals');
    await settleQueries();

    expect(store.filters.definitions.category.options()).toEqual([
      { value: 'uncategorized', label: 'Uncategorized' },
      { value: 'cafe', label: 'Cafés', group: 'Food and Drink' },
      { value: 'food', label: 'Food and Drink', group: undefined },
    ]);
  });
});
