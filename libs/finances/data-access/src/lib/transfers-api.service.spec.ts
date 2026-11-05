import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { TransfersApiService } from './transfers-api.service';

describe('TransfersApiService', () => {
  let httpController: HttpTestingController;
  let service: TransfersApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(TransfersApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch transfers', async () => {
    const response = {};

    const result$ = service.read({ status: ['PENDING'] });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/transfers?status=PENDING`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch a transfer', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/transfers/123`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should create a transfer', async () => {
    const response = { data: {} };

    const result$ = service.create({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/transfers`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should link a transfer', async () => {
    const response = { data: {} };

    const result$ = service.link({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/transfers/link`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should match transfers', async () => {
    const response = { data: { data: [] } };

    const result$ = service.match({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/transfers/match`,
      })
      .flush(response);

    expect(await result).toEqual(response.data.data);
  });

  it('should confirm a transfer', async () => {
    const response = {};

    const result$ = service.confirm('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/transfers/123/confirm`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should reject a transfer', async () => {
    const response = {};

    const result$ = service.reject('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/transfers/123/reject`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
