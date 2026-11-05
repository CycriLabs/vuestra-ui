import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ValuationsApiService } from './valuations-api.service';

describe('ValuationsApiService', () => {
  let httpController: HttpTestingController;
  let service: ValuationsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ValuationsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch valuations of an account', async () => {
    const response = {};

    const result$ = service.read('acc');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/acc/valuations`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should preview a reconciliation', async () => {
    const response = {};

    const result$ = service.previewReconciliation('acc', {
      date: '2026-01-31',
      balance: 100,
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/acc/valuations/reconciliation?balance=100&date=2026-01-31`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should create a valuation', async () => {
    const response = { data: {} };

    const result$ = service.create('acc', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/acc/valuations`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should update a valuation', async () => {
    const response = {};

    const result$ = service.update('acc', '123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/acc/valuations/123`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should delete a valuation', async () => {
    const response = {};

    const result$ = service.delete('acc', '123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/acc/valuations/123/delete`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should reconcile an account', async () => {
    const response = { data: {} };

    const result$ = service.reconcile('acc', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/acc/valuations/reconcile`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });
});
