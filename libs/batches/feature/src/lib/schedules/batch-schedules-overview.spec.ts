import { HttpTestingController } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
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
import { BatchSchedule } from '@vuestra/batches/api';
import { API, execution, job, list, schedule } from '../testing/batch-fixtures';
import {
  batchesTranslocoTesting,
  flush,
  textOf,
} from '../testing/batch-testing';
import { BatchScheduleActions } from './batch-schedule-actions';
import { BatchScheduleList } from './batch-schedule-list';
import { BatchSchedulesOverview } from './batch-schedules-overview';

const SCHEDULES_URL = `${API}/query/batches/schedules`;
const COMMAND_URL = `${API}/command/batches/schedules`;
const JOBS_URL = `${API}/query/batches/jobs`;

@Component({ template: '' })
class Empty {}

describe('BatchSchedulesOverview', () => {
  let harness: RouterTestingHarness;
  let httpController: HttpTestingController;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };
  let confirm: ReturnType<typeof vi.fn>;

  const text = () => textOf(harness.routeNativeElement as HTMLElement);
  const actions = () =>
    harness.routeDebugElement
      ?.query(By.directive(BatchScheduleList))
      .injector.get(BatchScheduleActions) as BatchScheduleActions;

  async function open(url: string) {
    await harness.navigateByUrl(url);
    harness.fixture.detectChanges();
  }

  async function settle() {
    await settleFixture(harness.fixture);
  }

  /** Opens the schedules and answers the requests of the page. */
  async function openSchedules(schedules: BatchSchedule[], query = '') {
    await open(`/batches/schedules${query}`);
    await flush(JOBS_URL, list([job({})]));
    await flush(request => request.url === SCHEDULES_URL, list(schedules));
    await settle();
  }

  /** Answers the requests that refresh the views after a change. */
  async function flushRefresh(schedules: BatchSchedule[]) {
    await flush(request => request.url === SCHEDULES_URL, list(schedules));
    await flush(JOBS_URL, list([job({})]));
    await settle();
  }

  beforeEach(async () => {
    toast = { success: vi.fn(), error: vi.fn() };
    confirm = vi.fn(() => of(true));

    await TestBed.configureTestingModule({
      imports: [batchesTranslocoTesting()],
      providers: [
        provideRouter([
          { path: 'batches/schedules', component: BatchSchedulesOverview },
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

  it('shows the schedules with their timing, time zone and executions', async () => {
    await openSchedules([
      schedule({
        lastExecution: execution({ executionId: 12, status: 'FAILED' }),
      }),
      schedule({
        id: 'schedule-2',
        name: 'Hourly',
        cronExpression: '0 0 * * * ?',
        timeZone: 'UTC',
        enabled: false,
        nextExecutionAt: null,
      }),
    ]);

    expect(text()).toContain('Workdays');
    expect(text()).toContain('Exchange rate synchronization');
    expect(text()).toContain('At 05:00 PM, Monday through Friday');
    expect(text()).toContain('0 0 17 ? * MON-FRI');
    expect(text()).toContain('Europe/Berlin');
    expect(text()).toContain('Failed');
    expect(text()).toContain('Hourly');
    expect(text()).toContain('Every hour');
    expect(text()).toContain('0 0 * * * ?');
    expect(text()).toContain('UTC');
    expect(text()).toContain('Disabled');
    expect(text()).toContain('Never executed');
    const links = Array.from(
      (harness.routeNativeElement as HTMLElement).querySelectorAll('a[href]')
    ).map(link => link.getAttribute('href'));
    expect(links).toContain('/batches/schedules/schedule-1');
    expect(links).toContain('/batches/jobs/exchange-rate-sync');
    expect(links).toContain('/batches/executions/12');
  });

  it('filters the schedules by the job and state in the URL', async () => {
    await open('/batches/schedules?job=exchange-rate-sync&enabled=false');
    await flush(JOBS_URL, list([job({})]));
    const request = await flush(
      request => request.url === SCHEDULES_URL,
      list([])
    );
    await settle();

    expect(request.request.params.get('jobName')).toBe('exchange-rate-sync');
    expect(request.request.params.get('enabled')).toBe('false');
    expect(text()).toContain('This job has no schedules.');
  });

  it('disables a schedule', async () => {
    await openSchedules([schedule({})]);

    actions().toggle(schedule({}));
    await flush(`${COMMAND_URL}/schedule-1/disable`, {
      data: schedule({ enabled: false }),
      metadata: {},
    });
    await vi.waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith({
        message: 'batches.sec-schedule-actions.disabled',
        params: { schedule: 'Workdays' },
      })
    );
    await flushRefresh([schedule({ enabled: false })]);
    expect(text()).toContain('Disabled');
  });

  it('deletes a schedule after asking', async () => {
    await openSchedules([schedule({})]);

    confirm.mockReturnValueOnce(of(false));
    actions().delete(schedule({}));
    httpController.expectNone(`${COMMAND_URL}/schedule-1`);

    actions().delete(schedule({}));
    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'batches.sec-schedule-actions.delete-title',
        params: {
          schedule: 'Workdays',
          job: 'Exchange rate synchronization',
        },
      })
    );
    const request = await flush(`${COMMAND_URL}/schedule-1`, null);
    expect(request.request.method).toBe('DELETE');
    await flushRefresh([]);
    expect(text()).toContain('There are no schedules.');
  });

  it('executes a schedule now and offers to show the execution', async () => {
    await openSchedules([schedule({})]);

    actions().execute(schedule({}));
    await flush(`${COMMAND_URL}/schedule-1/execute`, {
      data: execution({ executionId: 14, status: 'STARTING' }),
      metadata: {},
    });
    await vi.waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'batches.sec-schedule-actions.executed',
          params: { id: 14, schedule: 'Workdays' },
        })
      )
    );
    await flushRefresh([schedule({})]);

    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    toast.success.mock.calls[0][0].action.run();
    expect(navigate).toHaveBeenCalledWith(['/batches', 'executions', 14]);
  });

  it('reports a failed action', async () => {
    await openSchedules([schedule({})]);

    actions().execute(schedule({}));
    await flush(
      `${COMMAND_URL}/schedule-1/execute`,
      {
        data: {
          code: 'VALIDATION_ERROR',
          message:
            'Job "exchange-rate-sync" is already running (execution 12).',
          details: [],
        },
        metadata: {},
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({
        title: 'batches.sec-schedule-actions.errors.execute',
        message: 'Job "exchange-rate-sync" is already running (execution 12).',
      })
    );
  });
});
