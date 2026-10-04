import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@eam-js/core/http/testing';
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
