import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { BatchExecutionsApiService } from './batch-executions-api.service';

const API = 'https://api.cycrilabs.com/api/business';

describe('BatchExecutionsApiService', () => {
  let httpController: HttpTestingController;
  let service: BatchExecutionsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(BatchExecutionsApiService);
  });

  afterEach(() => httpController.verify());

  it('reads the history with filters, paging and sort', async () => {
    const response = { data: [], meta: {} };
    const result = firstValueFrom(
      service.read({
        jobName: 'exchange-rate-sync',
        status: 'FAILED',
        source: 'SCHEDULED',
        scheduleId: 's-1',
        createdFrom: '2026-11-01T00:00:00.000Z',
        $top: 25,
        $skip: 0,
        $sort: ['createTime,desc'],
      })
    );

    httpController
      .expectOne(
        request =>
          request.method === 'GET' &&
          request.urlWithParams ===
            `${API}/query/batches/executions?$skip=0&$sort=createTime,desc&$top=25&createdFrom=2026-11-01T00:00:00.000Z&jobName=exchange-rate-sync&scheduleId=s-1&source=SCHEDULED&status=FAILED`
      )
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('reads an execution with its details', async () => {
    const result = firstValueFrom(service.readOne(12));

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/batches/executions/12` })
      .flush({ executionId: 12 });

    expect(await result).toEqual({ executionId: 12 });
  });

  it('stops an execution', async () => {
    const result = firstValueFrom(service.stop(12));

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/batches/executions/12/stop`,
    });
    expect(request.request.body).toEqual({ data: {}, metadata: {} });
    request.flush({ data: null, metadata: {} });

    expect(await result).toBeUndefined();
  });

  it('restarts an execution and returns the new one', async () => {
    const result = firstValueFrom(service.restart(12));

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/batches/executions/12/restart`,
    });
    expect(request.request.body).toEqual({ data: {}, metadata: {} });
    request.flush({ data: { executionId: 13 }, metadata: {} });

    expect(await result).toEqual({ executionId: 13 });
  });
});
