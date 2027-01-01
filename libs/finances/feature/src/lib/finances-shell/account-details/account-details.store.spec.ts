import { HttpRequest } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  expectRequest,
  provideHttpTesting,
  settleQueries,
} from '@vuestra/core/http/testing';
import { AccountsStore } from '../../accounts.store';
import { AccountDetailsStore } from './account-details.store';

@Component({
  template: '',
  providers: [
    AccountDetailsStore,
    {
      provide: AccountsStore,
      useValue: { selectedEntityId: () => 'account-1' },
    },
  ],
})
class Page {
  readonly store = inject(AccountDetailsStore);
}

/** The query parameters of the request of the transactions. */
async function params() {
  const { request } = await expectRequest((r: HttpRequest<unknown>) =>
    r.url.endsWith('/accounts/account-1/transactions')
  ).then(testRequest => {
    testRequest.flush({
      data: [],
      meta: { count: 0, filterCount: 0, totalCount: 0 },
    });
    return testRequest;
  });
  return new URL(request.urlWithParams).searchParams;
}

describe('AccountDetailsStore', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 15, 12));
  });

  afterEach(() => vi.useRealTimers());

  async function create(url: string) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpTesting(),
        provideRouter([{ path: 'account', component: Page }]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    return (await harness.navigateByUrl(url, Page)).store;
  }

  it('requests the days of the query parameters', async () => {
    await create('/account?startDate=2026-12-20&endDate=2026-12-21');

    const query = await params();

    expect(query.get('startDate')).toBe('2026-12-20');
    expect(query.get('endDate')).toBe('2026-12-21');
  });

  it('shows the first page of a new range and keeps its days in the URL', async () => {
    const store = await create('/account?pageIndex=2');
    expect((await params()).get('$skip')).toBe('10');

    store.setDateRange(new Date(2026, 11, 20), new Date(2026, 11, 21));

    const query = await params();
    expect(query.get('$skip')).toBe('0');
    expect(query.get('startDate')).toBe('2026-12-20');
    await settleQueries();
    const { queryParams } = TestBed.inject(Router).parseUrl(
      TestBed.inject(Router).url
    );
    expect(queryParams['startDate']).toBe('2026-12-20');
    expect(queryParams['endDate']).toBe('2026-12-21');
    expect(queryParams['pageIndex']).not.toBe('2');
  });

  it('keeps the range when the URL returns the same days', async () => {
    const store = await create('/account');
    await params();

    store.setDateRange(store.startDate(), new Date(2026, 11, 20));
    const range = store.range();
    await params();
    await settleQueries();

    expect(store.range()).toBe(range);
    TestBed.inject(HttpTestingController).verify();
  });

  it('shows the current quarter for an invalid day', async () => {
    const store = await create('/account?startDate=nonsense');

    expect(store.startDate().getDate()).toBe(1);
    expect((await params()).get('startDate')).toMatch(/^\d{4}-\d{2}-01$/);
  });
});
