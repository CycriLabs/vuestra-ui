import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@vuestra/core/http';
import { firstValueFrom } from 'rxjs';
import { provideHttpTesting } from './http-testing.provider';
import { expectRequest, settleQueries } from './query-testing';

const URL = 'https://api.cycrilabs.com/api/items';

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
});
