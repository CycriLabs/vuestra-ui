import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { processErrorMapper } from '@vuestra/backend/api';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideHttpErrorMappers } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { provideL10n } from '@vuestra/core/l10n';
import { API, execution, job, parameter } from '../testing/batch-fixtures';
import { batchesTranslocoTesting, textOf } from '../testing/batch-testing';
import { BatchStartDialog } from './batch-start-dialog';

const START_URL = `${API}/command/batches/jobs/exchange-rate-sync/start`;

const JOB = job({
  parameters: [
    parameter({
      name: 'days',
      label: 'Days',
      description: 'Days to read back',
      type: 'INTEGER',
      required: true,
      defaultValue: '7',
      min: '1',
      max: '30',
    }),
    parameter({
      name: 'currency',
      label: 'Currency',
      type: 'STRING',
      defaultValue: 'EUR',
      allowedValues: ['EUR', 'USD'],
    }),
    parameter({
      name: 'dryRun',
      label: 'Dry run',
      type: 'BOOLEAN',
      defaultValue: 'false',
    }),
    parameter({ name: 'since', label: 'Since', type: 'DATE' }),
    parameter({ name: 'at', label: 'Effective at', type: 'DATETIME' }),
    parameter({
      name: 'provider',
      label: 'Provider',
      type: 'STRING',
      manuallyChangeable: false,
    }),
  ],
});

describe('BatchStartDialog', () => {
  let fixture: ComponentFixture<BatchStartDialog>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let close: ReturnType<typeof vi.fn>;

  const text = () => textOf(element);
  const daysInput = () =>
    element.querySelector('#batch-start-days') as HTMLInputElement;
  const errors = () =>
    Array.from(element.querySelectorAll('vx-error')).map(error =>
      error.textContent?.trim()
    );

  async function create(data = { job: JOB }) {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [BatchStartDialog, batchesTranslocoTesting()],
      providers: [
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        provideHttpTesting(),
        provideHttpErrorMappers(processErrorMapper),
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(BatchStartDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function enterDays(value: string) {
    daysInput().value = value;
    daysInput().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  afterEach(() => httpController.verify());

  it('shows the parameters that can be changed with their defaults', async () => {
    await create();

    expect(text()).toContain('Start Exchange rate synchronization');
    expect(text()).toContain('Days');
    expect(text()).toContain('Days to read back');
    expect(daysInput().value).toBe('7');
    expect(text()).toContain('Currency');
    expect(text()).toContain('EUR');
    expect(text()).toContain('Dry run');
    expect(element.querySelector('#batch-start-dryRun')).not.toBeNull();
    expect(element.querySelector('#batch-start-since')).not.toBeNull();
    // date-times are entered in the user's zone, which is named
    expect(text()).toMatch(/In your time zone \(.+\)/);
    expect(text()).not.toContain('Provider');
    expect(text()).toContain('1 further parameters keep their defaults.');
  });

  it('starts the job with the entered values and closes with the execution', async () => {
    await create();
    await enterDays('14');
    await submit();

    const request = httpController.expectOne(START_URL);
    expect(request.request.body).toEqual({
      data: {
        parameters: { days: '14', currency: 'EUR', dryRun: 'false' },
      },
      metadata: {},
    });
    const started = execution({ executionId: 13, status: 'STARTING' });
    request.flush({ data: started, metadata: {} });

    await vi.waitFor(() => expect(close).toHaveBeenCalledWith(started));
  });

  it('rejects a value out of bounds without calling the backend', async () => {
    await create();
    await enterDays('40');
    await submit();

    expect(errors()).toContain('Please enter a value of at most 30.');
    httpController.expectNone(START_URL);
  });

  it('shows the validation errors of the backend at their parameters', async () => {
    await create();
    await submit();

    httpController.expectOne(START_URL).flush(
      {
        data: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed.',
          details: [
            { detail: 'Parameter "days" must be a working day count.' },
            {
              detail:
                'Job "exchange-rate-sync" is already running (execution 12).',
            },
          ],
        },
        metadata: {},
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(errors()).toContain(
        'Parameter "days" must be a working day count.'
      );
    });
    expect(text()).toContain(
      'Job "exchange-rate-sync" is already running (execution 12).'
    );
    expect(close).not.toHaveBeenCalled();
  });

  it('starts a job without parameters with its defaults', async () => {
    await create({ job: job({ parameters: [] }) });

    expect(text()).toContain('it runs with its defaults');
    await submit();
    httpController
      .expectOne(START_URL)
      .flush({ data: execution({}), metadata: {} });
    await vi.waitFor(() => expect(close).toHaveBeenCalled());
  });
});
