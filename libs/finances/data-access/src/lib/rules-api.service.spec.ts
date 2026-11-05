import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { RulesApiService } from './rules-api.service';

describe('RulesApiService', () => {
  let httpController: HttpTestingController;
  let service: RulesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(RulesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch rules', async () => {
    const response = {};

    const result$ = service.read();
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/rules`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch a rule', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/rules/123`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should create a rule', async () => {
    const response = { data: {} };

    const result$ = service.create({} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/rules`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should replace a rule', async () => {
    const response = { data: {} };

    const result$ = service.update('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PUT',
        url: `https://api.cycrilabs.com/api/business/command/accounting/rules/123`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });

  it('should delete a rule', async () => {
    const response = {};

    const result$ = service.delete('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/rules/123/delete`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should apply a rule', async () => {
    const response = { data: {} };

    const result$ = service.apply('123', {} as any);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/accounting/rules/123/apply`,
      })
      .flush(response);

    expect(await result).toEqual(response.data);
  });
});
