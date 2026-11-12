import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { BatchJobsApiService } from './batch-jobs-api.service';

const API = 'https://api.cycrilabs.com/api/business';

describe('BatchJobsApiService', () => {
  let httpController: HttpTestingController;
  let service: BatchJobsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(BatchJobsApiService);
  });

  afterEach(() => httpController.verify());

  it('reads the jobs', async () => {
    const response = { data: [], meta: {} };
    const result = firstValueFrom(service.read());

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/batches/jobs` })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('reads a job by its name', async () => {
    const result = firstValueFrom(service.readOne('exchange-rate-sync'));

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/query/batches/jobs/exchange-rate-sync`,
      })
      .flush({ jobName: 'exchange-rate-sync' });

    expect(await result).toEqual({ jobName: 'exchange-rate-sync' });
  });

  it('starts a job with its parameters', async () => {
    const result = firstValueFrom(
      service.start('exchange-rate-sync', {
        data: { parameters: { startDate: '2026-11-01' } },
        metadata: {},
      })
    );

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/batches/jobs/exchange-rate-sync/start`,
    });
    expect(request.request.body).toEqual({
      data: { parameters: { startDate: '2026-11-01' } },
      metadata: {},
    });
    request.flush({ data: { executionId: 12, status: 'STARTING' } });

    expect(await result).toEqual({ executionId: 12, status: 'STARTING' });
  });
});
