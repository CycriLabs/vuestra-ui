import { HttpTestingController } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { processErrorMapper } from '@vuestra/backend/api';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { provideFeatureShellSlotsTesting } from '@vuestra/components/feature-shell-container/testing';
import { ToastService } from '@vuestra/components/toast';
import { provideHttpErrorMappers } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { provideL10n } from '@vuestra/core/l10n';
import { of } from 'rxjs';
import { API, execution, job, list, schedule } from '../testing/batch-fixtures';
import {
  batchesTranslocoTesting,
  flush,
  textOf,
} from '../testing/batch-testing';
import { BatchExecutionActions } from './batch-execution-actions';
import { BatchExecutionsHistory } from './batch-executions-history';

const EXECUTIONS_URL = `${API}/query/batches/executions`;
const FIRST_PAGE = `${EXECUTIONS_URL}?$skip=0&$sort=createTime,desc&$top=25`;
const JOBS_URL = `${API}/query/batches/jobs`;

@Component({ template: '' })
class Empty {}

describe('BatchExecutionsHistory', () => {
  let harness: RouterTestingHarness;
  let httpController: HttpTestingController;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };
  let confirm: ReturnType<typeof vi.fn>;

  const text = () => textOf(harness.routeNativeElement as HTMLElement);
  const history = () =>
    harness.routeDebugElement?.componentInstance as BatchExecutionsHistory & {
      params: { setFilter(change: object): void };
    };

  async function open(url: string) {
    await harness.navigateByUrl(url);
    harness.fixture.detectChanges();
  }

  beforeEach(async () => {
    toast = { success: vi.fn(), error: vi.fn() };
    confirm = vi.fn(() => of(true));

    await TestBed.configureTestingModule({
      imports: [batchesTranslocoTesting()],
      providers: [
        provideRouter([
          { path: 'batches/executions', component: BatchExecutionsHistory },
          { path: '**', component: Empty },
        ]),
        provideHttpTesting(),
        provideHttpErrorMappers(processErrorMapper),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ToastService, useValue: toast },
        { provide: ConfirmationService, useValue: { open: confirm } },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => httpController.verify());

  it('shows the executions with their job, source, duration and status', async () => {
    await open('/batches/executions');
    await flush(
      FIRST_PAGE,
      list([
        execution({ executionId: 12, durationMillis: 65_000 }),
        execution({
          executionId: 11,
          source: 'SCHEDULED',
          scheduleId: 'schedule-1',
          scheduleName: 'Workdays',
          startedBy: null,
          status: 'FAILED',
        }),
      ])
    );
    await flush(JOBS_URL, list([job({})]));
    await settleFixture(harness.fixture);

    expect(text()).toContain('#12');
    expect(text()).toContain('Exchange rate synchronization');
    expect(text()).toContain('1 min 5 s');
    expect(text()).toContain('Manual');
    expect(text()).toContain('alice');
    expect(text()).toContain('Scheduled');
    expect(text()).toContain('Workdays');
    expect(text()).toContain('Failed');
  });

  it('filters by the query parameters, e.g. of a schedule', async () => {
    await open(
      '/batches/executions?job=exchange-rate-sync&status=FAILED&schedule=schedule-1&from=2026-11-01&to=2026-11-12&sort=status,asc&page=2'
    );
    const request = await flush(
      request =>
        request.url === EXECUTIONS_URL &&
        request.params.get('jobName') === 'exchange-rate-sync',
      list([])
    );
    await flush(JOBS_URL, list([job({})]));
    await flush(
      `${API}/query/batches/schedules/schedule-1`,
      schedule({ name: 'Workdays' })
    );
    await settleFixture(harness.fixture);

    const params = request.request.params;
    expect(params.get('status')).toBe('FAILED');
    expect(params.get('scheduleId')).toBe('schedule-1');
    expect(params.get('createdFrom')).toBe(new Date(2026, 10, 1).toISOString());
    expect(params.get('createdTo')).toBe(new Date(2026, 10, 13).toISOString());
    expect(params.getAll('$sort')).toEqual(['status,asc']);
    expect(params.get('$skip')).toBe('25');
    expect(text()).toContain('Schedule: Workdays');
    expect(text()).toContain('No executions match the filters.');
  });

  it('keeps a changed filter in the URL and starts at the first page', async () => {
    await open('/batches/executions?page=3');
    await flush(
      `${EXECUTIONS_URL}?$skip=50&$sort=createTime,desc&$top=25`,
      list([])
    );
    await flush(JOBS_URL, list([job({})]));
    await settleFixture(harness.fixture);

    history().params.setFilter({ status: 'COMPLETED' });
    await flush(
      `${EXECUTIONS_URL}?$skip=0&$sort=createTime,desc&$top=25&status=COMPLETED`,
      list([])
    );
    await settleFixture(harness.fixture);

    expect(TestBed.inject(Router).url).toBe(
      '/batches/executions?status=COMPLETED'
    );
  });

  it('reads the page again while an execution is running', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      await open('/batches/executions');
      await flush(FIRST_PAGE, list([execution({ status: 'STARTED' })]));
      await flush(JOBS_URL, list([job({})]));
      await settleFixture(harness.fixture);
      expect(text()).toContain('Running');

      await vi.advanceTimersByTimeAsync(3_000);
      await flush(FIRST_PAGE, list([execution({ status: 'COMPLETED' })]));
      await settleFixture(harness.fixture);
      expect(text()).toContain('Completed');

      await vi.advanceTimersByTimeAsync(3_000);
      httpController.expectNone(FIRST_PAGE);
    } finally {
      vi.useRealTimers();
    }
  });

  it('stops a running execution after a confirmation', async () => {
    await open('/batches/executions');
    await flush(FIRST_PAGE, list([execution({ status: 'STARTED' })]));
    await flush(JOBS_URL, list([job({})]));
    await settleFixture(harness.fixture);

    harness.routeDebugElement?.injector
      .get(BatchExecutionActions)
      .stop(execution({ status: 'STARTED' }));

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'batches.sec-execution-actions.stop-message',
        params: { id: 12, job: 'Exchange rate synchronization' },
      })
    );
    const stop = await flush(`${API}/command/batches/executions/12/stop`, {
      data: null,
      metadata: {},
    });
    expect(stop.request.method).toBe('POST');
    await flush(FIRST_PAGE, list([execution({ status: 'STOPPING' })]));
    await flush(JOBS_URL, list([job({})]));
    await settleFixture(harness.fixture);

    expect(toast.success).toHaveBeenCalledWith({
      message: 'batches.sec-execution-actions.stop-requested',
      params: { id: 12 },
    });
    expect(text()).toContain('Stopping');
  });

  it('reports why an execution cannot be restarted', async () => {
    await open('/batches/executions');
    await flush(FIRST_PAGE, list([execution({ status: 'FAILED' })]));
    await flush(JOBS_URL, list([job({})]));
    await settleFixture(harness.fixture);

    harness.routeDebugElement?.injector
      .get(BatchExecutionActions)
      .restart(execution({ status: 'FAILED' }));
    await flush(
      `${API}/command/batches/executions/12/restart`,
      {
        data: {
          code: 'VALIDATION_ERROR',
          message: 'Execution 12 is not the newest execution of its instance.',
        },
        metadata: {},
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await settleFixture(harness.fixture);

    expect(toast.error).toHaveBeenCalledWith({
      title: 'batches.sec-execution-actions.errors.restart',
      message: 'Execution 12 is not the newest execution of its instance.',
    });
  });
});
