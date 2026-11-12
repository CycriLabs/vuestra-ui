import { HttpTestingController } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { ToastService } from '@vuestra/components/toast';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { provideL10n } from '@vuestra/core/l10n';
import { of } from 'rxjs';
import { API, execution, executionDetails } from '../testing/batch-fixtures';
import {
  batchesTranslocoTesting,
  flush,
  textOf,
} from '../testing/batch-testing';
import { BatchExecutionDetail } from './batch-execution-detail';

const EXECUTION_URL = `${API}/query/batches/executions/12`;

const FAILED = executionDetails({
  status: 'FAILED',
  exitStatus: 'FAILED',
  source: 'SCHEDULED',
  scheduleId: 'schedule-1',
  scheduleName: 'Workdays',
  startedBy: null,
  parameters: { startDate: '2026-11-01', endDate: '2026-11-12' },
  failure:
    'java.lang.IllegalStateException: Rates are stale\n\tat com.cycrilabs.Sync.run(Sync.java:42)',
  statistics: {
    fetched: 48,
    processed: 46,
    failed: 2,
    skipped: 0,
    failedItems: [{ reference: 'EUR/JPY', message: 'No rate for 2026-11-11' }],
    failedItemsTruncated: true,
  },
  steps: [
    {
      stepExecutionId: 1,
      stepName: 'synchronize',
      status: 'FAILED',
      exitStatus: 'FAILED',
      startTime: '2026-11-12T08:00:01Z',
      endTime: '2026-11-12T08:00:13Z',
      durationMillis: 12_000,
      readCount: 48,
      writeCount: 46,
      commitCount: 5,
      rollbackCount: 1,
      readSkipCount: 0,
      processSkipCount: 1,
      filterCount: 0,
      writeSkipCount: 1,
      failure: 'Rates are stale',
    },
  ],
  restartable: true,
});

@Component({ template: '' })
class Empty {}

describe('BatchExecutionDetail', () => {
  let harness: RouterTestingHarness;
  let httpController: HttpTestingController;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };
  let confirm: ReturnType<typeof vi.fn>;
  let actions: HTMLElement;

  const root = () => harness.routeNativeElement as HTMLElement;
  const text = () => textOf(root());
  const button = (root: Element, label: string) =>
    Array.from(root.querySelectorAll('button')).find(
      candidate =>
        candidate.textContent?.trim().endsWith(label) ||
        candidate.getAttribute('aria-label') === label
    ) as HTMLButtonElement | undefined;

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
          {
            path: 'batches/executions/:executionId',
            component: BatchExecutionDetail,
          },
          { path: '**', component: Empty },
        ]),
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ToastService, useValue: toast },
        { provide: ConfirmationService, useValue: { open: confirm } },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
    actions = renderFeatureShellSlot('actions');
  });

  afterEach(() => {
    httpController.verify();
    actions.remove();
  });

  it('shows the execution with its parameters, failure, statistics and steps', async () => {
    await open('/batches/executions/12');
    await flush(EXECUTION_URL, FAILED);
    await settleFixture(harness.fixture);

    expect(text()).toContain('Schedule Workdays');
    const scheduleLink = Array.from(root().querySelectorAll('a')).find(link =>
      link.textContent?.includes('Executions of the schedule')
    );
    expect(scheduleLink?.getAttribute('href')).toBe(
      '/batches/executions?schedule=schedule-1'
    );
    const schedulePage = Array.from(root().querySelectorAll('a')).find(
      link => link.textContent?.trim() === 'Workdays'
    );
    expect(schedulePage?.getAttribute('href')).toBe(
      '/batches/schedules/schedule-1'
    );
    expect(text()).toContain('startDate');
    expect(text()).toContain('2026-11-01');
    expect(text()).toContain(
      'java.lang.IllegalStateException: Rates are stale'
    );
    expect(text()).not.toContain('Sync.java:42');
    expect(text()).toContain('Processed');
    expect(text()).toContain('46');
    expect(text()).toContain('EUR/JPY');
    expect(text()).toContain('Only the first 1 failures are listed.');
    expect(text()).toContain('synchronize');
    expect(text()).toContain('12 s');

    button(root(), 'Show stack trace')?.click();
    await settleFixture(harness.fixture);
    expect(text()).toContain('Sync.java:42');
  });

  it('restarts a failed execution and opens the new one', async () => {
    await open('/batches/executions/12');
    await flush(EXECUTION_URL, FAILED);
    await settleFixture(harness.fixture);

    expect(button(actions, 'Stop')).toBeUndefined();
    button(actions, 'Restart')?.click();
    expect(confirm).toHaveBeenCalled();
    await flush(`${API}/command/batches/executions/12/restart`, {
      data: execution({ executionId: 13, status: 'STARTING' }),
      metadata: {},
    });
    // the restarted execution is read again before the new one is opened
    await flush(EXECUTION_URL, { ...FAILED, restartable: false });
    await flush(
      `${API}/query/batches/executions/13`,
      executionDetails({
        executionId: 13,
        status: 'STARTING',
        restartedExecutionId: 12,
      })
    );
    await settleFixture(harness.fixture);

    expect(TestBed.inject(Router).url).toBe('/batches/executions/13');
    expect(toast.success).toHaveBeenCalledWith({
      message: 'batches.sec-execution-actions.restarted',
      params: { id: 13 },
    });
    expect(text()).toContain('Restart of');
  });

  it('reads a running execution again until it finished', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      await open('/batches/executions/12');
      await flush(
        EXECUTION_URL,
        executionDetails({ status: 'STARTED', stoppable: true, endTime: null })
      );
      await settleFixture(harness.fixture);
      expect(button(actions, 'Stop')).toBeDefined();

      await vi.advanceTimersByTimeAsync(3_000);
      await flush(EXECUTION_URL, executionDetails({ status: 'COMPLETED' }));
      await settleFixture(harness.fixture);
      expect(button(actions, 'Stop')).toBeUndefined();

      await vi.advanceTimersByTimeAsync(3_000);
      httpController.expectNone(EXECUTION_URL);
    } finally {
      vi.useRealTimers();
    }
  });

  it('tells that an execution does not exist', async () => {
    await open('/batches/executions/99');
    await flush(`${API}/query/batches/executions/99`, null, {
      status: 404,
      statusText: 'Not Found',
    });
    await settleFixture(harness.fixture);

    expect(text()).toContain('Execution not found');
  });
});
