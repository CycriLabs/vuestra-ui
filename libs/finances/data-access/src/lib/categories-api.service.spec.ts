import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { CategoriesApiService } from './categories-api.service';

describe('CategoriesApiService', () => {
  let httpController: HttpTestingController;
  let service: CategoriesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(CategoriesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should create default categories', async () => {
    const response = { data: { data: [] } };

    const result$ = service.createDefaultCategories({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/categories/defaults`,
      })
      .flush(response);

    expect(await result).toEqual(response.data.data);
  });

  it('should create categories', async () => {
    const response = { data: {} };

    const result$ = service.create({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/categories`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should fetch categories', async () => {
    const response = {};

    const result$ = service.read({ $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/categories?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should update a category', async () => {
    const response = {};

    const result$ = service.update('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/accounting/categories/123`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should delete a category', async () => {
    const response = {};

    const result$ = service.delete({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/categories/delete`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should move a category', async () => {
    const response = {};

    const result$ = service.move('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/categories/123/move`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
