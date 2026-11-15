import { HttpTestingController } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { provideL10n } from '@vuestra/core/l10n';
import {
  API,
  execution,
  job,
  list,
  parameter,
  schedule,
} from '../testing/batch-fixtures';
import {
  batchesTranslocoTesting,
  flush,
  textOf,
} from '../testing/batch-testing';
import { BatchJobDetail } from './batch-job-detail';

const JOB_URL = `${API}/query/batches/jobs/exchange-rate-sync`;
const SCHEDULES_URL = `${API}/query/batches/schedules?jobName=exchange-rate-sync`;
const EXECUTIONS_URL = `${API}/query/batches/executions?$skip=0&$sort=createTime,desc&$top=10&jobName=exchange-rate-sync`;

@Component({ template: '' })
class Empty {}

describe('BatchJobDetail', () => {
  let harness: RouterTestingHarness;
  let httpController: HttpTestingController;
  let title: HTMLElement;

  const text = () => textOf(harness.routeNativeElement as HTMLElement);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [batchesTranslocoTesting()],
      providers: [
        provideRouter([
          { path: 'jobs/:jobName', component: BatchJobDetail },
          { path: '**', component: Empty },
        ]),
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
    title = renderFeatureShellSlot('title');
  });

  afterEach(() => {
    httpController.verify();
    title.remove();
  });

  it('shows the job with its parameters, schedules and recent executions', async () => {
    await harness.navigateByUrl('/jobs/exchange-rate-sync');
    harness.fixture.detectChanges();
    await flush(
      JOB_URL,
      job({
        parameters: [
          parameter({
            key: 'days',
            name: 'Days',
            type: 'NUMBER',
            required: true,
            defaultValue: 7,
            min: 1,
            max: 30,
            step: 1,
            unit: 'days',
            schedulable: false,
            manuallyChangeable: true,
          }),
          parameter({
            key: 'force',
            name: 'Force',
            type: 'CHECKBOX',
            defaultValue: false,
            position: 1,
          }),
        ],
      })
    );
    await flush(SCHEDULES_URL, list([schedule({})]));
    await flush(
      EXECUTIONS_URL,
      list([execution({ executionId: 7, status: 'FAILED' })])
    );
    await settleFixture(harness.fixture);

    expect(textOf(title)).toContain('Exchange rate synchronization');
    expect(text()).toContain('Days');
    expect(text()).toContain('Number');
    expect(text()).toContain('7 days');
    expect(text()).toContain('Yes/no');
    expect(text()).toContain('No');
    expect(text()).toContain('At least 1');
    expect(text()).toContain('At most 30');
    expect(text()).toContain('On manual start');
    expect(text()).toContain('Workdays');
    expect(text()).toContain('0 0 17 ? * MON-FRI');
    expect(text()).toContain('Europe/Berlin');
    expect(text()).toContain('#7');
    expect(text()).toContain('Failed');
  });

  it('tells that a job does not exist', async () => {
    await harness.navigateByUrl('/jobs/unknown');
    harness.fixture.detectChanges();
    await flush(`${API}/query/batches/jobs/unknown`, null, {
      status: 404,
      statusText: 'Not Found',
    });
    await settleFixture(harness.fixture);

    expect(text()).toContain('Job not found');
    expect(text()).toContain('There is no batch job "unknown".');
  });
});
