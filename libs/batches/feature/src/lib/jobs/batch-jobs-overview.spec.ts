import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { of } from 'rxjs';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { provideL10n } from '@vuestra/core/l10n';
import { API, execution, job, list } from '../testing/batch-fixtures';
import {
  batchesTranslocoTesting,
  flush,
  textOf,
} from '../testing/batch-testing';
import { BatchJobsOverview } from './batch-jobs-overview';

const JOBS_URL = `${API}/query/batches/jobs`;

describe('BatchJobsOverview', () => {
  let fixture: ComponentFixture<BatchJobsOverview>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let actions: HTMLElement;
  let openDialog: ReturnType<typeof vi.fn>;
  let toast: { success: ReturnType<typeof vi.fn> };

  const text = () => textOf(element);

  beforeEach(async () => {
    openDialog = vi.fn();
    toast = { success: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [BatchJobsOverview, batchesTranslocoTesting()],
      providers: [
        provideRouter([]),
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: Dialog, useValue: { open: openDialog, openDialogs: [] } },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(BatchJobsOverview);
    element = fixture.nativeElement;
    fixture.detectChanges();
    actions = renderFeatureShellSlot('actions');
  });

  afterEach(() => {
    httpController.verify();
    actions.remove();
  });

  it('shows the jobs with their schedules, last and next execution', async () => {
    await flush(
      JOBS_URL,
      list([
        job({
          lastExecution: execution({ status: 'FAILED', durationMillis: 850 }),
          scheduleCount: 2,
          enabledScheduleCount: 1,
        }),
        job({
          jobName: 'note-expiry',
          displayName: 'Note expiry',
          description: null,
          scheduleCount: 0,
          enabledScheduleCount: 0,
          nextExecutionAt: null,
        }),
      ])
    );
    await settleFixture(fixture);

    expect(text()).toContain('Exchange rate synchronization');
    expect(text()).toContain('1 of 2 active');
    expect(text()).toContain('Failed');
    expect(text()).toContain('850 ms');
    expect(text()).toContain('Note expiry');
    expect(text()).toContain('No schedules');
    expect(text()).toContain('Never executed');
    expect(text()).toContain('Not scheduled');
    const link = element.querySelector<HTMLAnchorElement>('a[href]');
    expect(link?.getAttribute('href')).toBe('/exchange-rate-sync');
  });

  it('reads the jobs again while an execution is running', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      await flush(
        JOBS_URL,
        list([job({ lastExecution: execution({ status: 'STARTED' }) })])
      );
      await settleFixture(fixture);
      expect(text()).toContain('Running');

      await vi.advanceTimersByTimeAsync(3_000);
      await flush(
        JOBS_URL,
        list([job({ lastExecution: execution({ status: 'COMPLETED' }) })])
      );
      await settleFixture(fixture);
      expect(text()).toContain('Completed');

      await vi.advanceTimersByTimeAsync(3_000);
      httpController.expectNone(JOBS_URL);
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows an error with a retry when the jobs cannot be loaded', async () => {
    await flush(JOBS_URL, null, { status: 0, statusText: 'Unknown Error' });
    await settleFixture(fixture);

    expect(text()).toContain(
      'The batch jobs could not be loaded: The server cannot be reached.'
    );

    const retry = Array.from(element.querySelectorAll('button')).find(
      button => button.textContent?.trim() === 'Retry'
    );
    retry?.click();
    await flush(JOBS_URL, list([job({})]));
    await settleFixture(fixture);

    expect(text()).toContain('Exchange rate synchronization');
  });

  it('starts a job and offers to show the started execution', async () => {
    await flush(JOBS_URL, list([job({})]));
    await settleFixture(fixture);

    const started = execution({ executionId: 13, status: 'STARTING' });
    openDialog.mockReturnValue({ closed: of(started) });
    (
      fixture.componentInstance as unknown as {
        starter: { start(job: unknown): void };
      }
    ).starter.start(job({}));

    expect(openDialog).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ data: { job: job({}) } })
    );
    expect(toast.success).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'batches.sec-start.started',
        params: { id: 13, job: 'Exchange rate synchronization' },
      })
    );
    // the jobs show the new execution
    await flush(JOBS_URL, list([job({ lastExecution: started })]));
    await settleFixture(fixture);
    expect(textOf(element)).toContain('Starting');

    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    toast.success.mock.calls[0][0].action.run();
    expect(navigate).toHaveBeenCalledWith(['/batches', 'executions', 13]);
  });
});
