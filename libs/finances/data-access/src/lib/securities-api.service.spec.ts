import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { SecuritiesApiService } from './securities-api.service';

describe('SecuritiesApiService', () => {
  let httpController: HttpTestingController;
  let service: SecuritiesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(SecuritiesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should search securities', async () => {
    const response = {};

    const result$ = service.read({ search: 'msci' });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/securities?search=msci`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch a security', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/securities/123`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch security prices', async () => {
    const response = {};

    const result$ = service.readPrices('123', { startDate: '2026-01-01' });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/securities/123/prices?startDate=2026-01-01`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch security fundamentals', async () => {
    const response = {};

    const result$ = service.readFundamentals('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/securities/123/fundamentals`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should create a security', async () => {
    const response = { data: {} };

    const result$ = service.create({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/securities`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should update a security', async () => {
    const response = {};

    const result$ = service.update('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/accounting/securities/123`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should set a security price', async () => {
    const response = { data: {} };

    const result$ = service.setPrice('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/securities/123/prices`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch the price synchronization', async () => {
    const response = { status: 'RUNNING' };

    const result = firstValueFrom(service.priceSyncStatus());

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/securities/prices/sync`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should report no price synchronization before the first run', async () => {
    const result = firstValueFrom(service.priceSyncStatus());

    httpController
      .expectOne(
        `https://api.cycrilabs.com/api/business/query/accounting/securities/prices/sync`
      )
      .flush(null, { status: 404, statusText: 'Not Found' });

    expect(await result).toBeNull();
  });

  it('should fail reading the price synchronization on other errors', async () => {
    const result = firstValueFrom(service.priceSyncStatus());

    httpController
      .expectOne(
        `https://api.cycrilabs.com/api/business/query/accounting/securities/prices/sync`
      )
      .flush(null, { status: 500, statusText: 'Server Error' });

    await expect(result).rejects.toMatchObject({ status: 500 });
  });

  it('should start a price synchronization of the watchlist', async () => {
    const response = { data: { status: 'RUNNING' } };

    const result = firstValueFrom(service.syncPrices());

    const request = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/accounting/securities/prices/sync`,
    });
    expect(request.request.body).toEqual({ data: {}, metadata: {} });
    request.flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should start a price synchronization of the given securities', async () => {
    const response = { data: { status: 'RUNNING' } };

    const result = firstValueFrom(service.syncPrices(['123', '456']));

    const request = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/accounting/securities/prices/sync`,
    });
    expect(request.request.body).toEqual({
      data: { securityIds: ['123', '456'] },
      metadata: {},
    });
    request.flush(response);

    expect(await result).toEqual(response.data);
  });
});
