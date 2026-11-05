import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { AccountBalancesApiService } from './account-balances-api.service';

describe('AccountBalancesApiService', () => {
  let httpController: HttpTestingController;
  let service: AccountBalancesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AccountBalancesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch account balances', async () => {
    const response = {};

    const result$ = service.read('123', {
      startDate: '2024-01-01',
      endDate: '2024-01-31',
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/123/balances?endDate=2024-01-31&startDate=2024-01-01`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
