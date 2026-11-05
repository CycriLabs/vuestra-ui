import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { InvestmentsApiService } from './investments-api.service';

describe('InvestmentsApiService', () => {
  let httpController: HttpTestingController;
  let service: InvestmentsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(InvestmentsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch trades of an account', async () => {
    const response = {};

    const result$ = service.readTrades('acc');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/acc/investments/trades`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch the portfolio of an account', async () => {
    const response = {};

    const result$ = service.readPortfolio('acc');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/acc/investments/portfolio`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should create a trade', async () => {
    const response = { data: {} };

    const result$ = service.createTrade('acc', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/acc/trades`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should delete a trade', async () => {
    const response = {};

    const result$ = service.deleteTrade('acc', '123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/acc/trades/123/delete`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
