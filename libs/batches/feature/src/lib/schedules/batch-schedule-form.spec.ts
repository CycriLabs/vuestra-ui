import { HttpTestingController } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HttpRequest } from '@angular/common/http';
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
import { API, job, list, parameter, schedule } from '../testing/batch-fixtures';
import {
  batchesTranslocoTesting,
  flush,
  textOf,
} from '../testing/batch-testing';
import { BatchScheduleCreate } from './batch-schedule-create';
import { BatchScheduleDetail } from './batch-schedule-detail';
import { BatchScheduleForm } from './batch-schedule-form';

const JOBS_URL = `${API}/query/batches/jobs`;
const SCHEDULES_URL = `${API}/command/batches/schedules`;
const JOB = job({
  parameters: [
    parameter({
      key: 'days',
      name: 'Days',
      type: 'NUMBER',
      required: true,
      defaultValue: 7,
      max: 30,
    }),
    parameter({
      key: 'dryRun',
      name: 'Dry run',
      type: 'CHECKBOX',
      schedulable: false,
      position: 1,
    }),
  ],
});
const BROWSER_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

const isPreview = (request: HttpRequest<unknown>) =>
  request.url.endsWith('/schedules/next-executions');

@Component({ template: '' })
class Empty {}

describe('BatchScheduleForm', () => {
  let harness: RouterTestingHarness;
  let httpController: HttpTestingController;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  const element = () => harness.routeNativeElement as HTMLElement;
  const text = () => textOf(element());
  const input = (id: string) =>
    element().querySelector(`#${id}`) as HTMLInputElement;
  const errors = () =>
    Array.from(element().querySelectorAll('vx-error')).map(error =>
      error.textContent?.trim()
    );
  const scheduleForm = () =>
    harness.routeDebugElement?.query(By.directive(BatchScheduleForm))
      .componentInstance as BatchScheduleForm & {
      form: Record<string, () => { value: { set(value: unknown): void } }>;
    };

  async function open(url: string) {
    await harness.navigateByUrl(url);
    harness.fixture.detectChanges();
  }

  async function settle() {
    await settleFixture(harness.fixture);
  }

  /** Answers the debounced preview of the next executions. */
  async function flushPreview(
    cronExpression: string,
    body: Parameters<typeof flush>[1] = {
      nextExecutions: ['2026-11-20T16:30:00Z'],
    },
    options?: { status: number; statusText: string }
  ) {
    const request = await flush(isPreview, body, options);
    expect(request.request.params.get('cronExpression')).toBe(cronExpression);
    await settle();
    return request;
  }

  async function submit() {
    element()
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
  }

  beforeEach(async () => {
    toast = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [batchesTranslocoTesting()],
      providers: [
        provideRouter([
          { path: 'batches/schedules/new', component: BatchScheduleCreate },
          {
            path: 'batches/schedules/:scheduleId',
            component: BatchScheduleDetail,
          },
          { path: '**', component: Empty },
        ]),
        provideHttpTesting(),
        provideHttpErrorMappers(processErrorMapper),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ToastService, useValue: toast },
        { provide: ConfirmationService, useValue: { open: () => of(true) } },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => httpController.verify());

  it('creates a schedule of the job given in the URL from a preset', async () => {
    await open('/batches/schedules/new?job=exchange-rate-sync');
    await flush(JOBS_URL, list([JOB]));
    await settle();

    // a new schedule is named like its job and runs daily in the user's zone
    expect(input('batch-schedule-name').value).toBe(
      'Exchange rate synchronization'
    );
    expect(input('batch-schedule-cron').value).toBe('0 0 6 * * ?');
    expect(input('batch-schedule-cron').readOnly).toBe(true);
    expect(text()).toContain(`Daily at 06:00 AM (${BROWSER_ZONE})`);
    expect(input('batch-schedule-days').value).toBe('7');
    expect(input('batch-schedule-dryRun')).toBeNull();
    expect(text()).toContain('1 more parameters always use their default.');
    await flushPreview('0 0 6 * * ?');
    expect(text()).toContain('Next executions');
    expect(text()).toContain(`Shown in your time zone (${BROWSER_ZONE}).`);

    const { form } = scheduleForm();
    form['preset']().value.set('weekly');
    form['weekday']().value.set('FRI');
    form['time']().value.set('17:30');
    await settle();
    expect(input('batch-schedule-cron').value).toBe('0 30 17 ? * FRI');
    expect(text()).toContain('Every Friday at 05:30 PM');
    await flushPreview('0 30 17 ? * FRI');

    await submit();
    const request = httpController.expectOne(SCHEDULES_URL);
    expect(request.request.body).toEqual({
      data: {
        name: 'Exchange rate synchronization',
        jobName: 'exchange-rate-sync',
        cronExpression: '0 30 17 ? * FRI',
        timeZone: BROWSER_ZONE,
        enabled: true,
        parameters: { days: 7 },
      },
      metadata: {},
    });
    request.flush({ data: schedule({ id: 'schedule-9' }), metadata: {} });

    await vi.waitFor(() =>
      expect(TestBed.inject(Router).url).toBe('/batches/schedules/schedule-9')
    );
    expect(toast.success).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'batches.sec-schedule-form.created' })
    );
    // the schedule page reads the new schedule
    httpController
      .match(request => request.url.includes('/query/batches/'))
      .forEach(request => request.flush(null, { status: 404, statusText: '' }));
  });

  it('validates a custom cron expression with the backend', async () => {
    await open('/batches/schedules/new?job=exchange-rate-sync');
    await flush(JOBS_URL, list([JOB]));
    await settle();
    await flushPreview('0 0 6 * * ?');

    scheduleForm().form['preset']().value.set('custom');
    await settle();
    const cron = input('batch-schedule-cron');
    expect(cron.readOnly).toBe(false);
    // the expression of the preset is kept to edit it
    expect(cron.value).toBe('0 0 6 * * ?');

    cron.value = '0 17 * * 1-5';
    cron.dispatchEvent(new Event('input'));
    cron.dispatchEvent(new Event('blur'));
    await settle();
    expect(errors()).toContain(
      'A Quartz cron expression has 6 or 7 fields, starting with the second.'
    );
    expect(text()).toContain(
      'Enter a valid cron expression to see the next executions.'
    );

    cron.value = '0 0 6 31 2 ?';
    cron.dispatchEvent(new Event('input'));
    await settle();
    await flushPreview(
      '0 0 6 31 2 ?',
      {
        data: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid cron expression "0 0 6 31 2 ?": never fires.',
          details: [],
        },
        metadata: {},
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await vi.waitFor(async () => {
      await settle();
      expect(errors()).toContain(
        'Invalid cron expression "0 0 6 31 2 ?": never fires.'
      );
    });

    // the form is not sent while the backend objects
    await submit();
    httpController.expectNone(SCHEDULES_URL);
  });

  it('changes a schedule with its values and shows backend errors at their fields', async () => {
    await open('/batches/schedules/schedule-1');
    await flush(
      `${API}/query/batches/schedules/schedule-1`,
      schedule({ parameters: { days: 3, dryRun: true } })
    );
    await flush(`${API}/query/batches/jobs/exchange-rate-sync`, JOB);
    await settle();

    expect(input('batch-schedule-name').value).toBe('Workdays');
    // no preset builds the expression
    expect(text()).toContain('Custom cron expression');
    expect(input('batch-schedule-cron').value).toBe('0 0 17 ? * MON-FRI');
    expect(text()).toContain('Quartz syntax');
    expect(input('batch-schedule-days').value).toBe('3');
    await flushPreview('0 0 17 ? * MON-FRI');

    const name = input('batch-schedule-name');
    name.value = 'Weekdays';
    name.dispatchEvent(new Event('input'));
    await submit();

    const request = httpController.expectOne(`${SCHEDULES_URL}/schedule-1`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      data: {
        name: 'Weekdays',
        cronExpression: '0 0 17 ? * MON-FRI',
        timeZone: 'Europe/Berlin',
        enabled: true,
        parameters: { days: 3 },
      },
      metadata: {},
    });
    request.flush(
      {
        data: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed.',
          details: [
            {
              detail: 'Parameter "days" must be at most 30.',
              source: 'parameters.days',
            },
          ],
        },
        metadata: {},
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await vi.waitFor(async () => {
      await settle();
      expect(errors()).toContain('Parameter "days" must be at most 30.');
    });

    // a changed value clears the error of the backend
    const days = input('batch-schedule-days');
    days.value = '5';
    days.dispatchEvent(new Event('input'));
    await settle();
    expect(errors()).not.toContain('Parameter "days" must be at most 30.');
    await submit();
    httpController
      .expectOne(`${SCHEDULES_URL}/schedule-1`)
      .flush({ data: schedule({ name: 'Weekdays' }), metadata: {} });
    await vi.waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'batches.sec-schedule-detail.saved',
          params: { schedule: 'Weekdays' },
        })
      )
    );
    // the schedule and its job are read again
    await flush(`${API}/query/batches/schedules/schedule-1`, schedule({}));
    await flush(`${API}/query/batches/jobs/exchange-rate-sync`, JOB);
  });
});
