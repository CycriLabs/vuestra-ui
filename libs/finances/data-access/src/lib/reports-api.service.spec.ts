import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ReportsApiService } from './reports-api.service';

describe('ReportsApiService', () => {
  let httpController: HttpTestingController;
  let service: ReportsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ReportsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch the income statement', async () => {
    const response = {};

    const result$ = service.readIncomeStatement({
      startDate: '2026-01-01',
      endDate: '2026-01-31',
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/reports/income-statement?endDate=2026-01-31&startDate=2026-01-01`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch the net worth', async () => {
    const response = {};

    const result$ = service.readNetWorth({
      startDate: '2026-01-01',
      endDate: '2026-01-31',
      interval: 'MONTH',
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/reports/net-worth?endDate=2026-01-31&interval=MONTH&startDate=2026-01-01`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch the dividend report', async () => {
    const response = {};

    const result$ = service.dividends({ year: 2026, currency: 'USD' });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/reports/dividends?currency=USD&year=2026`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
