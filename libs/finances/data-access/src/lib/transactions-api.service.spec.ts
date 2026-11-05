import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { TransactionsApiService } from './transactions-api.service';

describe('TransactionsApiService', () => {
  let httpController: HttpTestingController;
  let service: TransactionsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(TransactionsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch transactions', async () => {
    const response = {};

    const result$ = service.read({});
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/transactions`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch the totals of the filtered transactions', async () => {
    const response = { currency: 'EUR', debit: 150.5, credit: 4000 };

    const result = firstValueFrom(
      service.readTotals({ description: 'rent', category: ['uncategorized'] })
    );

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/transactions/totals?category=uncategorized&description=rent`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
