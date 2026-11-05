import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { MerchantsApiService } from './merchants-api.service';

describe('MerchantsApiService', () => {
  let httpController: HttpTestingController;
  let service: MerchantsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(MerchantsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create merchants', async () => {
    const response = { data: {} };

    const result$ = service.create({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/merchants`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch merchants', async () => {
    const response = {};

    const result$ = service.read({ $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/merchants?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should update a merchant', async () => {
    const response = {};

    const result$ = service.update('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/accounting/merchants/123`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
