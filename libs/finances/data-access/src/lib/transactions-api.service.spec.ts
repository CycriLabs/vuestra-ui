import { HttpParams } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@eam-js/core/http/testing';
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

    const result$ = service.read(new HttpParams(), {});
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/transactions`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
