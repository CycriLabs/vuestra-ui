import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { IssuesApiService } from './issues-api.service';

describe('IssuesApiService', () => {
  let service: IssuesApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(IssuesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch issues', async () => {
    const response = {};

    const result$ = service.read({ $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/issues?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch a single issue', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/issues/123`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should bulk delete issues', async () => {
    const result$ = service.bulkDelete({
      data: { issueIds: ['1', '2'] },
      metadata: {},
    });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/issues/bulk-delete`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });

  it('should return empty observable when bulk delete has no issue ids', async () => {
    const result$ = service.bulkDelete({
      data: { issueIds: [] },
      metadata: {},
    });
    const result = firstValueFrom(result$, { defaultValue: undefined });

    httpController.expectNone(
      `https://api.cycrilabs.com/api/business/command/projects/issues/bulk-delete`
    );

    expect(await result).toBeUndefined();
  });

  it('should fetch issue children', async () => {
    const response = {};

    const result$ = service.readChildren('123', { $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/issues/123/children?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
