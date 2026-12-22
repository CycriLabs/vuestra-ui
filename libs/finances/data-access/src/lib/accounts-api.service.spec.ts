import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { AccountsApiService } from './accounts-api.service';

describe('AccountsApiService', () => {
  let httpController: HttpTestingController;
  let service: AccountsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AccountsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create accounts', async () => {
    const response = { data: {} };

    const result$ = service.create({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch accounts', async () => {
    const response = {};

    const result$ = service.read({ $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch an account', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/accounts/123`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should update an account', async () => {
    const response = {};

    const result$ = service.update('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/accounting/accounts/123`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should read and change the access of an account', async () => {
    const url = 'https://api.cycrilabs.com/api/business';
    const access = { visibility: 'PRIVATE' as const, entries: [] };

    const read = firstValueFrom(service.readAccess('123'));
    httpController
      .expectOne({
        method: 'GET',
        url: `${url}/query/accounting/accounts/123/access`,
      })
      .flush(access);
    expect(await read).toEqual(access);

    const update = firstValueFrom(service.updateAccess('123', access));
    const updateRequest = httpController.expectOne({
      method: 'PUT',
      url: `${url}/command/accounting/accounts/123/access`,
    });
    expect(updateRequest.request.body).toEqual(access);
    updateRequest.flush(access);
    await update;

    const owner = { ownerType: 'PERSON', ownerId: 'bob' } as const;
    const transfer = firstValueFrom(service.transferOwnership('123', owner));
    const transferRequest = httpController.expectOne({
      method: 'PUT',
      url: `${url}/command/accounting/accounts/123/access/owner`,
    });
    expect(transferRequest.request.body).toEqual(owner);
    transferRequest.flush(access);
    await transfer;
  });
});
