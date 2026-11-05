import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ExchangeRatesApiService } from './exchange-rates-api.service';

describe('ExchangeRatesApiService', () => {
  let httpController: HttpTestingController;
  let service: ExchangeRatesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ExchangeRatesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch exchange rates', async () => {
    const response = {};

    const result$ = service.read({ fromCurrency: 'USD' });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/exchange-rates?fromCurrency=USD`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch an exchange rate', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/exchange-rates/123`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should set an exchange rate', async () => {
    const response = { data: {} };

    const result$ = service.set({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/exchange-rates`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch exchange rates with filters and sort', async () => {
    const result = firstValueFrom(
      service.read({
        fromCurrency: 'EUR',
        startDate: '2026-10-01',
        endDate: '2026-10-16',
        source: 'MANUAL',
        $sort: ['date,desc'],
      })
    );

    httpController
      .expectOne(
        request =>
          request.method === 'GET' &&
          request.urlWithParams ===
            'https://api.cycrilabs.com/api/business/query/accounting/exchange-rates?$sort=date,desc&endDate=2026-10-16&fromCurrency=EUR&source=MANUAL&startDate=2026-10-01'
      )
      .flush({ data: [], meta: {} });

    expect(await result).toBeDefined();
  });

  it('should fetch the synchronization', async () => {
    const response = { status: 'RUNNING' };

    const result = firstValueFrom(service.readSync());

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/exchange-rates/sync`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should report no synchronization before the first run', async () => {
    const result = firstValueFrom(service.readSync());

    httpController
      .expectOne(
        `https://api.cycrilabs.com/api/business/query/accounting/exchange-rates/sync`
      )
      .flush(null, { status: 404, statusText: 'Not Found' });

    expect(await result).toBeNull();
  });

  it('should fail reading the synchronization on other errors', async () => {
    const result = firstValueFrom(service.readSync());

    httpController
      .expectOne(
        `https://api.cycrilabs.com/api/business/query/accounting/exchange-rates/sync`
      )
      .flush(null, { status: 500, statusText: 'Server Error' });

    await expect(result).rejects.toMatchObject({ status: 500 });
  });

  it('should start a synchronization', async () => {
    const response = { data: { status: 'RUNNING' } };

    const result = firstValueFrom(
      service.synchronize({ data: { startDate: '2026-10-01' }, metadata: {} })
    );

    const request = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/accounting/exchange-rates/sync`,
    });
    expect(request.request.body).toEqual({
      data: { startDate: '2026-10-01' },
      metadata: {},
    });
    request.flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should delete an exchange rate', async () => {
    const response = {};

    const result$ = service.delete('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/exchange-rates/123/delete`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
