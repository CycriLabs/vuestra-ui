import {
  BatchJob,
  BatchJobParameter,
  BatchSchedule,
  UpdateBatchScheduleDto,
} from '@vuestra/batches/api';
import { ApiError } from '@vuestra/core/http';
import { PropertyValues } from '@vuestra/properties/api';
import {
  apply,
  max,
  maxLength,
  min,
  readonly,
  required,
  SchemaFn,
  validate,
} from '@angular/forms/signals';
import {
  batchParametersSchema,
  createParameterValues,
  toParameterServerErrors,
  toParameterValues,
} from '../parameters';
import { browserTimeZone } from '../shared';
import {
  buildCron,
  DEFAULT_TIMING,
  detectTiming,
  hasQuartzFields,
  normalizeCron,
  ScheduleTiming,
} from './cron';
import { CronObjection } from './next-executions-preview';

const ERRORS = 'batches.sec-schedule-form.errors';

/** Translates a key of the translations with its parameters. */
type Translate = (key: string, params?: Record<string, unknown>) => string;

/** The values of the schedule form. */
export interface BatchScheduleFormModel extends ScheduleTiming {
  name: string;
  /** Built from the preset, or entered for `custom`. */
  cronExpression: string;
  timeZone: string;
  enabled: boolean;
  parameters: PropertyValues;
}

/** Longest name of a schedule. */
export const SCHEDULE_NAME_MAX_LENGTH = 255;

/** The parameters of a job that a schedule can set. */
export function schedulableParameters(job: BatchJob): BatchJobParameter[] {
  return job.parameters.filter(parameter => parameter.schedulable);
}

/**
 * The form values of a schedule, or those of a new schedule of the job: it
 * is named like the job, runs daily in the user's time zone and passes the
 * parameter defaults.
 */
export function createScheduleFormModel(
  job: BatchJob,
  schedule: BatchSchedule | null
): BatchScheduleFormModel {
  const parameters = createParameterValues(
    schedulableParameters(job),
    schedule?.parameters
  );
  if (!schedule) {
    return {
      ...DEFAULT_TIMING,
      name: job.displayName,
      cronExpression: buildCron(DEFAULT_TIMING) ?? '',
      timeZone: browserTimeZone(),
      enabled: true,
      parameters,
    };
  }
  return {
    ...detectTiming(schedule.cronExpression),
    name: schedule.name,
    cronExpression: schedule.cronExpression,
    timeZone: schedule.timeZone,
    enabled: schedule.enabled,
    parameters,
  };
}

/** What is sent to create or change a schedule. */
export function toScheduleDto(
  job: BatchJob,
  model: BatchScheduleFormModel
): UpdateBatchScheduleDto {
  return {
    name: model.name.trim(),
    cronExpression: normalizeCron(model.cronExpression),
    timeZone: model.timeZone,
    enabled: model.enabled,
    parameters: toParameterValues(schedulableParameters(job), model.parameters),
  };
}

const TIMED_PRESETS = ['daily', 'weekly', 'monthly'];

/**
 * The validation of the schedule form: a name, the time, weekday or day of
 * month a preset needs, a cron expression with 6 or 7 fields the backend
 * does not object to, a time zone and valid parameters. The expression of a
 * preset is read-only.
 */
export function batchScheduleSchema(
  parameters: readonly BatchJobParameter[],
  translate: Translate,
  cronObjection: () => CronObjection | null
): SchemaFn<BatchScheduleFormModel> {
  const t = translate;
  const requiredMessage = { message: () => t(`${ERRORS}.required`) };
  return path => {
    required(path.name, requiredMessage);
    maxLength(path.name, SCHEDULE_NAME_MAX_LENGTH, {
      message: () =>
        t(`${ERRORS}.max-length`, { maxLength: SCHEDULE_NAME_MAX_LENGTH }),
    });
    required(path.time, {
      ...requiredMessage,
      when: ({ valueOf }) => TIMED_PRESETS.includes(valueOf(path.preset)),
    });
    required(path.dayOfMonth, {
      ...requiredMessage,
      when: ({ valueOf }) => valueOf(path.preset) === 'monthly',
    });
    min(path.dayOfMonth, 1, { message: () => t(`${ERRORS}.day-of-month`) });
    max(path.dayOfMonth, 28, { message: () => t(`${ERRORS}.day-of-month`) });
    readonly(
      path.cronExpression,
      ({ valueOf }) => valueOf(path.preset) !== 'custom'
    );
    required(path.cronExpression, requiredMessage);
    validate(path.cronExpression, ({ value }) => {
      const cron = normalizeCron(value());
      if (!cron) {
        return undefined;
      }
      if (!hasQuartzFields(cron)) {
        return { kind: 'cron-fields', message: t(`${ERRORS}.cron-fields`) };
      }
      const objection = cronObjection();
      return objection?.cron === cron
        ? { kind: 'cron', message: objection.message }
        : undefined;
    });
    required(path.timeZone, requiredMessage);
    apply(path.parameters, batchParametersSchema(parameters));
  };
}

/** Fields of the form a backend error can be about. */
export type ScheduleErrorField =
  | 'name'
  | 'cronExpression'
  | 'timeZone'
  | `parameters.${string}`;

export interface BatchScheduleServerError {
  /** The field the error is about; `null` for the request. */
  field: ScheduleErrorField | null;
  message: string;
}

const SCHEDULE_FIELDS = ['name', 'cronExpression', 'timeZone'] as const;

function fieldOfMessage(message: string): ScheduleErrorField | null {
  if (/cron/i.test(message)) {
    return 'cronExpression';
  }
  if (/time ?zone/i.test(message)) {
    return 'timeZone';
  }
  return null;
}

/**
 * Splits a backend error into its messages and assigns them to the fields
 * they are about: a parameter (see `toParameterServerErrors`), or the name,
 * cron expression or time zone, named by the source of a detail or the
 * message, e.g. `Invalid cron expression "...": ...`.
 */
export function toScheduleServerErrors(
  error: ApiError,
  parameters: readonly BatchJobParameter[],
  translate: Translate
): BatchScheduleServerError[] {
  const sources = error.details.map(({ source }) =>
    typeof source === 'string' ? source.split('.').pop() : undefined
  );
  return toParameterServerErrors(error, parameters, translate).map(
    ({ key, message }, index) => {
      if (key) {
        return { field: `parameters.${key}` as const, message };
      }
      if (error.status === 0) {
        return { field: null, message };
      }
      const source = SCHEDULE_FIELDS.find(field => field === sources[index]);
      return { field: source ?? fieldOfMessage(message), message };
    }
  );
}
