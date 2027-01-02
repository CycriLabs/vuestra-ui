import { HttpClient } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { Component, inject, PendingTasks } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { firstValueFrom } from 'rxjs';
import { provideHttpTesting } from './http-testing.provider';
import { expectRequest, settleFixture, settleQueries } from './query-testing';

const URL = 'https://api.cycrilabs.com/api/items';

/** Loads the details once the item is loaded, like dependent queries do. */
@Component({
  selector: 'vx-item-details',
  template: '{{ details.data() }}',
})
class ItemDetails {
  readonly item = injectQuery(() => ({
    queryKey: ['item'],
    queryFn: () => Promise.resolve('item-1'),
  }));
  readonly details = injectQuery(() => {
    const id = this.item.data();
    return {
      queryKey: ['details', id],
      queryFn: () => Promise.resolve(`details of ${id}`),
      enabled: !!id,
    };
  });
}

/** Shows the answer of a request. */
@Component({ selector: 'vx-open-requests', template: '{{ item.data() }}' })
class OpenRequests {
  private readonly http = inject(HttpClient);
  readonly item = injectQuery(() => ({
    queryKey: ['item'],
    queryFn: () => firstValueFrom(this.http.get<string>(URL)),
  }));
}

/** Is never stable, without any request. */
@Component({ selector: 'vx-busy', template: '' })
class Busy {
  readonly done = inject(PendingTasks).add();
}

const messageOf = (promise: Promise<void>) =>
  promise.then(
    () => 'settled',
    (error: Error) => error.message
  );

describe('query testing', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });
  });

  it('should wait for a request issued later', async () => {
    const http = TestBed.inject(HttpClient);
    let response: Promise<unknown> | undefined;
    setTimeout(() => (response = firstValueFrom(http.get(URL))), 50);

    const request = await expectRequest({ method: 'GET', url: URL });
    request.flush({ id: 1 });

    expect(await response).toEqual({ id: 1 });
  });

  it('should fail without a matching request', async () => {
    await expect(expectRequest(URL, 100)).rejects.toThrow(URL);
  });

  it('should wait for running queries', async () => {
    const queryClient = TestBed.inject(QueryClient);
    let resolve: (value: number) => void = () => undefined;
    const query = queryClient.fetchQuery({
      queryKey: ['items'],
      queryFn: () => new Promise<number>(done => (resolve = done)),
    });
    setTimeout(() => resolve(1), 50);

    await settleQueries();

    expect(queryClient.isFetching()).toBe(0);
    expect(await query).toBe(1);
  });

  it('should fail while queries are running', async () => {
    const queryClient = TestBed.inject(QueryClient);
    void queryClient.fetchQuery({
      queryKey: ['items'],
      queryFn: () => new Promise<number>(() => undefined),
    });

    await expect(settleQueries(100)).rejects.toThrow('still running');
  });

  it('should wait for queries started after other queries', async () => {
    const queryClient = TestBed.inject(QueryClient);
    void queryClient.fetchQuery({
      queryKey: ['first'],
      queryFn: () => Promise.resolve(1),
    });
    setTimeout(() =>
      queryClient.fetchQuery({
        queryKey: ['second'],
        queryFn: () => Promise.resolve(2),
      })
    );

    await settleQueries();

    expect(queryClient.getQueryData(['second'])).toBe(2);
  });

  it('should render the results of dependent queries', async () => {
    const fixture = TestBed.createComponent(ItemDetails);

    await settleFixture(fixture);

    expect(fixture.nativeElement.textContent).toBe('details of item-1');
  });

  it('should settle while timers are faked', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'Date'] });
    try {
      const fixture = TestBed.createComponent(ItemDetails);

      await settleFixture(fixture);

      expect(fixture.nativeElement.textContent).toBe('details of item-1');
    } finally {
      vi.useRealTimers();
    }
  });

  it('should fail while the component keeps changing', async () => {
    const fixture = TestBed.createComponent(ItemDetails);
    const interval = setInterval(
      () => (fixture.nativeElement.textContent = String(Date.now())),
      1
    );

    await expect(settleFixture(fixture, 100)).rejects.toThrow('still change');
    clearInterval(interval);
  });

  describe('with open requests', () => {
    it('should name the request and leave it to the spec', async () => {
      const fixture = TestBed.createComponent(OpenRequests);

      expect(await messageOf(settleFixture(fixture, 100))).toBe(
        `The component is not stable after 100ms. Open requests: GET ${URL}`
      );

      TestBed.inject(HttpTestingController).expectOne(URL).flush('item-1');
      await settleFixture(fixture);
      expect(fixture.nativeElement.textContent).toBe('item-1');
    });

    it('should name all requests except for cancelled ones', async () => {
      const http = TestBed.inject(HttpClient);
      const fixture = TestBed.createComponent(OpenRequests);
      http.post(`${URL}?notify=true`, {}).subscribe();
      http.delete(`${URL}/1`).subscribe().unsubscribe();

      const message = await messageOf(settleFixture(fixture, 100));

      expect(message).toContain(`GET ${URL}`);
      expect(message).toContain(`POST ${URL}?notify=true`);
      expect(message).not.toContain('DELETE');
    });

    it('should say if there is none', async () => {
      const fixture = TestBed.createComponent(Busy);

      expect(await messageOf(settleFixture(fixture, 100))).toBe(
        'The component is not stable after 100ms. There are no open requests.'
      );
      fixture.componentInstance.done();
    });

    it('should name them while timers are faked', async () => {
      vi.useFakeTimers();
      try {
        const fixture = TestBed.createComponent(OpenRequests);

        expect(await messageOf(settleFixture(fixture, 100))).toContain(
          `Open requests: GET ${URL}`
        );
      } finally {
        vi.useRealTimers();
      }
    });

    it('should name them when only queries are settled', async () => {
      const http = TestBed.inject(HttpClient);
      void TestBed.inject(QueryClient).fetchQuery({
        queryKey: ['items'],
        queryFn: () => firstValueFrom(http.get(URL)),
      });

      expect(await messageOf(settleQueries(100))).toBe(
        `1 queries or mutations are still running after 100ms. Open requests: GET ${URL}`
      );
    });

    it('should fail by default before Vitest ends the test', async () => {
      const fixture = TestBed.createComponent(OpenRequests);

      expect(await messageOf(settleFixture(fixture))).toContain(`GET ${URL}`);
    });
  });
});
