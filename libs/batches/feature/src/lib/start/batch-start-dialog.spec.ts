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
      key: 'days',
      name: 'Days',
      description: 'Days to read back',
      type: 'NUMBER',
      required: true,
      defaultValue: 7,
      min: 1,
      max: 30,
      step: 1,
    }),
    parameter({
      key: 'currency',
      name: 'Currency',
      type: 'SELECT',
      defaultValue: 'EUR',
      options: [
        { value: 'EUR', label: 'Euro' },
        { value: 'USD', label: 'US dollar' },
      ],
    }),
    parameter({
      key: 'dryRun',
      name: 'Dry run',
      type: 'CHECKBOX',
      defaultValue: false,
    }),
    parameter({ key: 'since', name: 'Since', type: 'DATE' }),
    parameter({
      key: 'securityIds',
      name: 'Securities',
      type: 'TEXT',
      pattern: '[0-9a-f-]{36}(,[0-9a-f-]{36})*',
    }),
    parameter({
      key: 'provider',
      name: 'Provider',
      type: 'TEXT',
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

  async function enter(id: string, value: string) {
    const input = element.querySelector(
      `#batch-start-${id}`
    ) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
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
    expect(text()).toContain('Euro');
    expect(text()).toContain('Dry run');
    expect(element.querySelector('#batch-start-dryRun')).not.toBeNull();
    expect(element.querySelector('#batch-start-since')).not.toBeNull();
    expect(element.querySelector('#batch-start-securityIds')).not.toBeNull();
    expect(text()).not.toContain('Provider');
    expect(text()).toContain('1 further parameters keep their defaults.');
  });

  it('starts the job with the entered values and closes with the execution', async () => {
    await create();
    await enter('days', '14');
    await submit();

    const request = httpController.expectOne(START_URL);
    expect(request.request.body).toEqual({
      data: {
        parameters: { days: 14, currency: 'EUR', dryRun: false },
      },
      metadata: {},
    });
    const started = execution({ executionId: 13, status: 'STARTING' });
    request.flush({ data: started, metadata: {} });

    await vi.waitFor(() => expect(close).toHaveBeenCalledWith(started));
  });

  it('rejects a value out of bounds without calling the backend', async () => {
    await create();
    await enter('days', '40');
    await submit();

    expect(errors()).toContain('Please enter a value of at most 30.');
    httpController.expectNone(START_URL);
  });

  it('rejects a text that does not match the pattern of the parameter', async () => {
    await create();
    await enter('securityIds', 'AAPL');
    await submit();

    expect(errors()).toContain('Please enter a value in the expected format.');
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
            {
              errorCode: 'PROPERTY_OUT_OF_RANGE',
              detail: 'The value of "Days" is not between 1 and 30.',
              source: 'parameters.days',
              value: 31,
            },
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
      expect(errors()).toContain('The value 31 is outside the allowed range.');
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
