import { ApiError } from '@vuestra/core/http';
import { job, parameter, schedule } from '../testing/batch-fixtures';
import {
  createScheduleFormModel,
  toScheduleDto,
  toScheduleServerErrors,
} from './batch-schedule-form-model';

const DAYS = parameter({
  key: 'days',
  name: 'Days',
  type: 'NUMBER',
  defaultValue: 7,
});
const DRY_RUN = parameter({
  key: 'dryRun',
  name: 'Dry run',
  type: 'CHECKBOX',
  schedulable: false,
});
const JOB = job({ displayName: 'Exchange rates', parameters: [DAYS, DRY_RUN] });

describe('createScheduleFormModel', () => {
  it('starts a new schedule daily with the parameter defaults', () => {
    const model = createScheduleFormModel(JOB, null);

    expect(model).toMatchObject({
      name: 'Exchange rates',
      preset: 'daily',
      time: '06:00',
      cronExpression: '0 0 6 * * ?',
      enabled: true,
      parameters: { days: 7 },
    });
    expect(model.timeZone).toBe(
      Intl.DateTimeFormat().resolvedOptions().timeZone
    );
  });

  it('reads a schedule with its preset and schedulable parameters', () => {
    const model = createScheduleFormModel(
      JOB,
      schedule({
        name: 'Evening',
        cronExpression: '0 0 17 ? * FRI',
        timeZone: 'Europe/Berlin',
        enabled: false,
        parameters: { days: 3, dryRun: true },
      })
    );

    expect(model).toMatchObject({
      name: 'Evening',
      preset: 'weekly',
      time: '17:00',
      weekday: 'FRI',
      timeZone: 'Europe/Berlin',
      enabled: false,
      parameters: { days: 3 },
    });
    expect(model.parameters).not.toHaveProperty('dryRun');
  });
});

describe('toScheduleDto', () => {
  it('sends the trimmed values and the set parameters', () => {
    const model = createScheduleFormModel(JOB, null);

    expect(
      toScheduleDto(JOB, {
        ...model,
        name: ' Nightly ',
        cronExpression: ' 0  0 2 * * ? ',
        timeZone: 'UTC',
        parameters: { days: null },
      })
    ).toEqual({
      name: 'Nightly',
      cronExpression: '0 0 2 * * ?',
      timeZone: 'UTC',
      enabled: true,
      parameters: {},
    });
  });
});

describe('toScheduleServerErrors', () => {
  const translate = (key: string) => key;

  it('assigns the messages to the fields they are about', () => {
    const error = new ApiError('Bad request', 400, [
      { message: 'Invalid cron expression "x": bad' },
      {
        message: 'The value of "Days" is not between 1 and 30.',
        source: 'parameters.days',
      },
      { message: 'must not be blank', source: 'data.name' },
      { message: 'Unknown time zone "Mars/Base"' },
      { message: 'Something else' },
    ]);

    expect(toScheduleServerErrors(error, [DAYS], translate)).toEqual([
      { field: 'cronExpression', message: 'Invalid cron expression "x": bad' },
      {
        field: 'parameters.days',
        message: 'The value of "Days" is not between 1 and 30.',
      },
      { field: 'name', message: 'must not be blank' },
      { field: 'timeZone', message: 'Unknown time zone "Mars/Base"' },
      { field: null, message: 'Something else' },
    ]);
  });

  it('reports an unreachable server for the request', () => {
    expect(
      toScheduleServerErrors(new ApiError('', 0), [DAYS], translate)
    ).toEqual([{ field: null, message: 'batches.errors.unreachable' }]);
  });
});
