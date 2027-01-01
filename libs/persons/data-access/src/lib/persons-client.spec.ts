import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { PersonsClient } from './persons-client';

describe('PersonsClient', () => {
  let httpController: HttpTestingController;
  let service: PersonsClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(PersonsClient);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create a person', async () => {
    const response = {};

    const result$ = service.create({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/persons`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should fetch persons', async () => {
    const response = {};

    const result$ = service.read({ $top: 10, $skip: 0 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/persons?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBe(response);
  });

  it('should find persons by name and ID', () => {
    service
      .read({ $top: 10, $skip: 0, search: 'alice ex', id: ['1', '2'] })
      .subscribe();

    const { request } = httpController.expectOne(r =>
      r.url.endsWith('/business/query/persons')
    );
    const params = new URL(request.urlWithParams).searchParams;
    expect(params.get('search')).toBe('alice ex');
    expect(params.getAll('id')).toEqual(['1', '2']);
  });

  it('should fetch a person', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/persons/123`,
      })
      .flush(response);

    expect(await result).toBe(response);
  });
});
