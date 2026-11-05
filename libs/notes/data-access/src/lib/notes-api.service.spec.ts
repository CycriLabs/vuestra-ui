import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { NotesApiService } from './notes-api.service';

describe('NotesApiService', () => {
  let httpController: HttpTestingController;
  let service: NotesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(NotesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a note', async () => {
    const response = { data: { id: '1' }, metadata: {} };

    const result$ = service.create({
      data: {
        name: 'Note',
        status: 'ACTIVE',
        businessModule: 'ACCOUNTING',
        businessType: 'ACCOUNT_TRANSACTION',
        businessIdentifier: 'tx-1',
      },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/notes`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch notes', async () => {
    const response = {};

    const result$ = service.read({ $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/notes?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch a single note', async () => {
    const response = { id: '1' };

    const result$ = service.readOne('1');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/notes/1`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch notes of a business entity', async () => {
    const response = {};

    const result$ = service.readForEntity({
      businessModule: 'ACCOUNTING',
      businessType: 'ACCOUNT_TRANSACTION',
      businessIdentifier: 'tx-1',
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/notes/ACCOUNTING/ACCOUNT_TRANSACTION/tx-1`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should update a note', async () => {
    const response = { data: { id: '1' }, metadata: {} };

    const result$ = service.update('1', {
      data: { name: 'Updated' },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/notes/1`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should delete a note', async () => {
    const result$ = service.delete('1');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'DELETE',
        url: `https://api.cycrilabs.com/api/business/command/notes/1`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });
});
