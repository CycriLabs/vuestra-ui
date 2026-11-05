import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { BudgetsApiService } from './budgets-api.service';

describe('BudgetsApiService', () => {
  let httpController: HttpTestingController;
  let service: BudgetsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(BudgetsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch a budget', async () => {
    const response = {};

    const result$ = service.readOne('2026-10');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/budgets/2026-10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch budget suggestions', async () => {
    const response = {};

    const result$ = service.readSuggestions('2026-10');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/budgets/2026-10/suggestions`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should update a budget', async () => {
    const response = { data: {} };

    const result$ = service.update('2026-10', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/accounting/budgets/2026-10`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should update a budget category', async () => {
    const response = { data: {} };

    const result$ = service.updateCategory('2026-10', 'cat', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/accounting/budgets/2026-10/categories/cat`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });
});
