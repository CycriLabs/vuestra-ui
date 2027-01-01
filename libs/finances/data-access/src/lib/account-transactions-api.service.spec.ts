import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { AccountTransactionsApiService } from './account-transactions-api.service';

describe('AccountTransactionsApiService', () => {
  let httpController: HttpTestingController;
  let service: AccountTransactionsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AccountTransactionsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a transaction', async () => {
    const response = { data: {} };

    const result$ = service.create('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/123/transactions`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch transactions', async () => {
    const response = {};

    const result$ = service.read(
      '123',
      { startDate: '2026-10-01', endDate: '2026-12-31' },
      {
        $skip: 0,
        $top: 10,
      }
    );
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/123/transactions?$skip=0&$top=10&endDate=2026-12-31&startDate=2026-10-01`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should update a transaction', async () => {
    const response = { data: {} };

    const result$ = service.update('123', '456', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/123/transactions/456`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should discard a draft transaction', async () => {
    const response = { data: {} };

    const result$ = service.discardDraftTransaction('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/123/transactions/discard-draft-transaction`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should apply a draft transaction', async () => {
    const response = { data: {} };

    const result$ = service.applyDraftTransaction('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/123/transactions/apply-draft-transaction`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should update a draft transaction', async () => {
    const response = { data: {} };
    const payload = {
      metadata: {},
      data: {
        transactionId: '456',
        date: '2026-12-30',
        items: [{ id: '789', amount: -12.5 }],
      },
    };

    const result = firstValueFrom(
      service.updateDraftTransaction('123', payload)
    );

    const request = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/123/transactions/update-draft-transaction`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should create a receipt transaction', async () => {
    const response = { data: {} };
    const formData = new FormData();

    const result$ = service.createReceipt('123', formData);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/123/transactions/receipt-transaction`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should attach a receipt to a transaction', async () => {
    const response = { data: {} };
    const formData = new FormData();

    const result$ = service.attachReceipt('123', formData);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/123/transactions/attach-receipt`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch the receipts of a transaction', async () => {
    const response = { data: [] };

    const result = firstValueFrom(service.readReceipts('123', '456'));

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/123/transactions/456/receipts`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should download a receipt of a transaction', async () => {
    const response = new Blob(['content']);

    const result = firstValueFrom(service.downloadReceipt('123', '456', '789'));

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/123/transactions/456/receipts/789/download`,
      })
      .flush(response);

    expect(await result).toBe(response);
  });

  it('should fetch transaction data', async () => {
    const response = {};

    const result$ = service.readData('123', {});
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/123/transactions/data`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
