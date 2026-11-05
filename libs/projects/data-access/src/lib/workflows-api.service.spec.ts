import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { WorkflowsApiService } from './workflows-api.service';

describe('WorkflowsApiService', () => {
  let service: WorkflowsApiService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(WorkflowsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch workflows', async () => {
    const response = {};

    const result$ = service.read({ $skip: 0, $top: 10 });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/workflows?$skip=0&$top=10`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should fetch a single workflow', async () => {
    const response = {};

    const result$ = service.readOne('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/workflows/123`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });
});
