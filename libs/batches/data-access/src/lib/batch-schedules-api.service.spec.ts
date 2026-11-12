import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CreateBatchScheduleDto } from '@vuestra/batches/api';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { BatchSchedulesApiService } from './batch-schedules-api.service';

const API = 'https://api.cycrilabs.com/api/business';

const SCHEDULE: CreateBatchScheduleDto = {
  name: 'Workdays',
  jobName: 'exchange-rate-sync',
  cronExpression: '0 0 17 ? * MON-FRI',
  timeZone: 'Europe/Berlin',
  enabled: true,
  parameters: {},
};

describe('BatchSchedulesApiService', () => {
  let httpController: HttpTestingController;
  let service: BatchSchedulesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(BatchSchedulesApiService);
  });

  afterEach(() => httpController.verify());

  it('reads the schedules of a job', async () => {
    const response = { data: [], meta: {} };
    const result = firstValueFrom(
      service.read({ jobName: 'exchange-rate-sync', enabled: true })
    );

    httpController
      .expectOne(
        request =>
          request.method === 'GET' &&
          request.urlWithParams ===
            `${API}/query/batches/schedules?enabled=true&jobName=exchange-rate-sync`
      )
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('reads a schedule', async () => {
    const result = firstValueFrom(service.readOne('s-1'));

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/batches/schedules/s-1` })
      .flush({ id: 's-1' });

    expect(await result).toEqual({ id: 's-1' });
  });

  it('reads the next executions of a cron expression', async () => {
    const result = firstValueFrom(
      service.readNextExecutions({
        cronExpression: '0 0 17 ? * MON-FRI',
        timeZone: 'Europe/Berlin',
        count: 3,
      })
    );

    const request = httpController.expectOne(
      candidate =>
        candidate.method === 'GET' &&
        candidate.url === `${API}/query/batches/schedules/next-executions`
    );
    expect(request.request.params.get('cronExpression')).toBe(
      '0 0 17 ? * MON-FRI'
    );
    expect(request.request.params.get('timeZone')).toBe('Europe/Berlin');
    expect(request.request.params.get('count')).toBe('3');
    request.flush({ nextExecutions: ['2026-11-13T16:00:00Z'] });

    expect(await result).toEqual({ nextExecutions: ['2026-11-13T16:00:00Z'] });
  });

  it('creates a schedule', async () => {
    const result = firstValueFrom(
      service.create({ data: SCHEDULE, metadata: {} })
    );

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/batches/schedules`,
    });
    expect(request.request.body).toEqual({ data: SCHEDULE, metadata: {} });
    request.flush({ data: { id: 's-1', ...SCHEDULE }, metadata: {} });

    expect(await result).toEqual({ id: 's-1', ...SCHEDULE });
  });

  it('updates a schedule', async () => {
    const update = {
      name: SCHEDULE.name,
      cronExpression: SCHEDULE.cronExpression,
      timeZone: SCHEDULE.timeZone,
      enabled: SCHEDULE.enabled,
      parameters: SCHEDULE.parameters,
    };
    const result = firstValueFrom(
      service.update('s-1', { data: update, metadata: {} })
    );

    const request = httpController.expectOne({
      method: 'PUT',
      url: `${API}/command/batches/schedules/s-1`,
    });
    expect(request.request.body).toEqual({ data: update, metadata: {} });
    request.flush({ data: { id: 's-1', ...SCHEDULE }, metadata: {} });

    expect(await result).toEqual({ id: 's-1', ...SCHEDULE });
  });

  it('deletes a schedule', async () => {
    const result = firstValueFrom(service.delete('s-1'));

    const request = httpController.expectOne({
      method: 'DELETE',
      url: `${API}/command/batches/schedules/s-1`,
    });
    expect(request.request.body).toBeNull();
    request.flush({ data: null, metadata: {} });

    expect(await result).toBeUndefined();
  });

  it.each([
    ['enable', 'enable'],
    ['disable', 'disable'],
    ['execute', 'execute'],
  ] as const)('%ss a schedule', async (method, path) => {
    const result = firstValueFrom<unknown>(service[method]('s-1'));

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/batches/schedules/s-1/${path}`,
    });
    expect(request.request.body).toEqual({ data: {}, metadata: {} });
    request.flush({ data: { id: 'result' }, metadata: {} });

    expect(await result).toEqual({ id: 'result' });
  });
});
