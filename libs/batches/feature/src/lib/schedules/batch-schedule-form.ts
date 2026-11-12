import {
  Component,
  computed,
  effect,
  inject,
  Injector,
  input,
  OnInit,
  output,
  signal,
  untracked,
} from '@angular/core';
import { FieldTree, form, FormField, FormRoot } from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { BatchJob, BatchSchedule } from '@vuestra/batches/api';
import { BatchSchedulesApiService } from '@vuestra/batches/data-access';
import { Button } from '@vuestra/components/button';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { Switch } from '@vuestra/components/switch';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import { lastValueFrom } from 'rxjs';
import { BatchParameterForm } from '../parameters';
import { timeZones } from '../shared';
import {
  BatchScheduleFormModel,
  batchScheduleSchema,
  createScheduleFormModel,
  schedulableParameters,
  toScheduleDto,
  toScheduleServerErrors,
} from './batch-schedule-form-model';
import { BatchSchedulePreview } from './batch-schedule-preview';
import { BatchScheduleTiming } from './batch-schedule-timing';
import { buildCron } from './cron';
import { injectNextExecutionsPreview } from './next-executions-preview';

const I18N = 'batches.sec-schedule-form';

/**
 * Creates or changes a schedule of a job: its name, its timing from a preset
 * or a cron expression, the time zone, whether it is enabled and the values
 * of the parameters that can be scheduled. Previews the next executions
 * while typing; the backend computing them also validates the expression.
 * Emits the saved schedule.
 */
@Component({
  selector: 'batch-schedule-form',
  imports: [
    BatchParameterForm,
    BatchSchedulePreview,
    BatchScheduleTiming,
    Button,
    FormField,
    FormFieldImports,
    FormRoot,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    Select,
    Switch,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'batches.sec-schedule-form'"
      class="flex flex-col gap-6"
      [formRoot]="form"
    >
      @if (error()) {
        <vx-notification-box type="error">{{ error() }}</vx-notification-box>
      }

      <vx-form-field class="max-w-xl">
        <label for="batch-schedule-name" vxLabel>{{ t('name') }}</label>
        <input
          autocomplete="off"
          id="batch-schedule-name"
          type="text"
          vxInput
          [formField]="form.name"
        />
      </vx-form-field>

      <fieldset class="grid gap-4 lg:grid-cols-2">
        <legend class="mb-4 text-base font-semibold">{{ t('timing') }}</legend>
        <div class="flex flex-col gap-4">
          <batch-schedule-timing [form]="form" />
          <vx-form-field>
            <label for="batch-schedule-time-zone" vxLabel>
              {{ t('time-zone') }}
            </label>
            <vx-select
              id="batch-schedule-time-zone"
              [ariaLabel]="t('time-zone')"
              [clearable]="false"
              [formField]="form.timeZone"
              [items]="timeZones"
            />
            <vx-hint>{{ t('time-zone-hint') }}</vx-hint>
          </vx-form-field>
        </div>
        <batch-schedule-preview
          class="bg-muted self-start rounded-md p-4"
          [dates]="preview.dates()"
          [error]="previewError()"
          [loading]="preview.loading()"
        />
      </fieldset>

      <div class="flex items-center gap-2">
        <vx-switch id="batch-schedule-enabled" [formField]="form.enabled" />
        <label class="text-sm font-medium" for="batch-schedule-enabled">
          {{ t('enabled') }}
        </label>
      </div>

      <fieldset class="flex max-w-xl flex-col gap-4">
        <legend class="mb-4 text-base font-semibold">
          {{ t('parameters') }}
        </legend>
        @if (parameters().length > 0) {
          <batch-parameter-form
            idPrefix="batch-schedule"
            [field]="form.parameters"
            [parameters]="parameters()"
          />
        } @else {
          <p class="text-muted-foreground text-sm">{{ t('no-parameters') }}</p>
        }
        @if (fixedParameters() > 0) {
          <span class="text-muted-foreground text-xs">
            {{ t('fixed-parameters', { count: fixedParameters() }) }}
          </span>
        }
      </fieldset>

      <div class="flex justify-end gap-2">
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="cancelled.emit()"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>save</vx-icon>
          {{ t(schedule() ? 'save' : 'create') }}
        </button>
      </div>
    </form>
  `,
  host: { class: 'block' },
})
export class BatchScheduleForm implements OnInit {
  private readonly injector = inject(Injector);
  private readonly service = inject(BatchSchedulesApiService);
  private readonly transloco = inject(TranslocoService);
  private readonly localeService = inject(TranslocoLocaleService);

  /** The job of the schedule; the form is created for its parameters. */
  readonly job = input.required<BatchJob>();
  /** The schedule to change; `null` to create one. */
  readonly schedule = input<BatchSchedule | null>(null);

  readonly saved = output<BatchSchedule>();
  readonly cancelled = output<void>();

  protected readonly timeZones = timeZones();
  protected readonly parameters = computed(() =>
    schedulableParameters(this.job())
  );
  protected readonly fixedParameters = computed(
    () => this.job().parameters.length - this.parameters().length
  );

  readonly error = signal('');

  private readonly model = signal<BatchScheduleFormModel>({
    preset: 'custom',
    time: '',
    weekday: 'MON',
    dayOfMonth: null,
    name: '',
    cronExpression: '',
    timeZone: 'UTC',
    enabled: true,
    parameters: {},
  });

  /** Created once the inputs are known, as its rules depend on the job. */
  protected form!: FieldTree<BatchScheduleFormModel>;

  /** The expression of a preset; `null` for a custom one. */
  private readonly presetCron = computed(() => buildCron(this.model()));

  protected readonly preview = injectNextExecutionsPreview(() => this.model());

  protected readonly previewError = computed(() => {
    switch (this.preview.problem()) {
      case 'invalid':
        return this.transloco.translate(`${I18N}.no-preview`);
      case 'failed':
        return this.transloco.translate(`${I18N}.errors.preview`);
      default:
        return null;
    }
  });

  constructor() {
    // a preset writes its expression; switching to custom keeps it to edit
    effect(() => {
      const cron = this.presetCron();
      if (cron !== null && cron !== untracked(this.model).cronExpression) {
        this.model.update(model => ({ ...model, cronExpression: cron }));
      }
    });
  }

  ngOnInit() {
    this.model.set(createScheduleFormModel(this.job(), this.schedule()));
    this.form = this.createForm();
  }

  private createForm() {
    const messages = {
      translate: (key: string, params?: Record<string, unknown>) =>
        this.transloco.translate(key, params),
      formatDate: (date: Date, withTime: boolean) =>
        this.localeService.localizeDate(date, undefined, {
          dateStyle: 'medium',
          timeStyle: withTime ? 'short' : undefined,
        }),
    };
    return form(
      this.model,
      batchScheduleSchema(this.parameters(), messages, () =>
        this.preview.objection()
      ),
      {
        injector: this.injector,
        submission: {
          action: async f => {
            this.error.set('');
            try {
              this.saved.emit(await lastValueFrom(this.save()));
              return undefined;
            } catch (err: unknown) {
              return this.serverErrors(err as ApiError, f);
            }
          },
          onInvalid: focusFirstInvalidField,
        },
      }
    );
  }

  private save() {
    const job = this.job();
    const schedule = this.schedule();
    const dto = toScheduleDto(job, this.model());
    return schedule
      ? this.service.update(schedule.id, createPayload(dto))
      : this.service.create(createPayload({ ...dto, jobName: job.jobName }));
  }

  /** Shows the errors at their fields, the others above the form. */
  private serverErrors(
    error: ApiError,
    fields: FieldTree<BatchScheduleFormModel>
  ) {
    const errors = toScheduleServerErrors(
      error,
      this.parameters(),
      this.transloco.translate('batches.errors.unreachable')
    );
    this.error.set(
      errors
        .filter(({ field }) => !field)
        .map(({ message }) => message)
        .join(' ')
    );
    const parameterFields = fields.parameters as unknown as Record<
      string,
      FieldTree<unknown>
    >;
    return errors.flatMap(({ field, message }) => {
      if (!field) {
        return [];
      }
      const fieldTree = field.startsWith('parameters.')
        ? parameterFields[field.slice('parameters.'.length)]
        : fields[field as 'name' | 'cronExpression' | 'timeZone'];
      return [{ kind: 'server', message, fieldTree }];
    });
  }
}
