import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { WatchlistApiService } from './watchlist-api.service';

describe('WatchlistApiService', () => {
  let httpController: HttpTestingController;
  let service: WatchlistApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(WatchlistApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch the watchlist', async () => {
    const response = {
      data: [
        {
          id: '1',
          securityId: '123',
          security: { name: 'SAP SE', ticker: 'SAP', currency: 'EUR' },
          createdAt: '2026-10-16T12:00:00Z',
          price: null,
          keyFigures: { marketCap: 2.81e11, currency: 'EUR' },
          lastSyncError: null,
        },
      ],
      meta: { count: 1, filterCount: 1, totalCount: 1 },
      lastSuccessfulSyncAt: '2026-10-17T05:00:00Z',
    };

    const result$ = service.read();
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/watchlist`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should add a watchlist entry', async () => {
    const payload = { data: { securityId: '123' } } as any;

    const result$ = service.add(payload);
    const result = firstValueFrom(result$);

    const request = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/accounting/watchlist`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush(null);

    expect(await result).toBeNull();
  });

  it('should remove a watchlist entry', async () => {
    const result$ = service.remove('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'DELETE',
        url: `https://api.cycrilabs.com/api/business/command/accounting/watchlist/123`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });
});
