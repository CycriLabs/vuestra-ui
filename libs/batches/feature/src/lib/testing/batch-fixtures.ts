import {
  BatchExecution,
  BatchExecutionDetails,
  BatchJob,
  BatchJobParameter,
  BatchSchedule,
} from '@vuestra/batches/api';
import { CollectionDto } from '@vuestra/backend/api';

/** Base URL of the business endpoints in specs. */
export const API = 'https://api.cycrilabs.com/api/business';

export const parameter = (
  extra: Partial<BatchJobParameter>
): BatchJobParameter => ({
  name: 'startDate',
  label: 'Start date',
  description: null,
  type: 'DATE',
  required: false,
  defaultValue: null,
  min: null,
  max: null,
  maxLength: null,
  pattern: null,
  allowedValues: [],
  schedulable: true,
  manuallyChangeable: true,
  ...extra,
});

export const execution = (extra: Partial<BatchExecution>): BatchExecution => ({
  executionId: 12,
  jobName: 'exchange-rate-sync',
  jobDisplayName: 'Exchange rate synchronization',
  source: 'MANUAL',
  scheduleId: null,
  scheduleName: null,
  startedBy: 'alice',
  status: 'COMPLETED',
  exitStatus: 'COMPLETED',
  createTime: '2026-11-12T08:00:00Z',
  startTime: '2026-11-12T08:00:01Z',
  endTime: '2026-11-12T08:00:13Z',
  durationMillis: 12_000,
  ...extra,
});

export const executionDetails = (
  extra: Partial<BatchExecutionDetails>
): BatchExecutionDetails => ({
  ...execution({}),
  parameters: {},
  failure: null,
  steps: [],
  statistics: null,
  stoppable: false,
  restartable: false,
  restartedExecutionId: null,
  ...extra,
});

export const job = (extra: Partial<BatchJob>): BatchJob => ({
  jobName: 'exchange-rate-sync',
  displayName: 'Exchange rate synchronization',
  description: 'Reads the exchange rates of the configured currencies.',
  concurrentExecutionAllowed: false,
  parameters: [
    parameter({ name: 'startDate', label: 'Start date' }),
    parameter({ name: 'endDate', label: 'End date' }),
  ],
  lastExecution: null,
  scheduleCount: 1,
  enabledScheduleCount: 1,
  nextExecutionAt: '2026-11-12T16:00:00Z',
  ...extra,
});

export const schedule = (extra: Partial<BatchSchedule>): BatchSchedule => ({
  id: 'schedule-1',
  name: 'Workdays',
  jobName: 'exchange-rate-sync',
  jobDisplayName: 'Exchange rate synchronization',
  cronExpression: '0 0 17 ? * MON-FRI',
  timeZone: 'Europe/Berlin',
  enabled: true,
  parameters: {},
  nextExecutionAt: '2026-11-12T16:00:00Z',
  lastExecution: null,
  created: '2026-11-01T10:00:00',
  updated: '2026-11-01T10:00:00',
  ...extra,
});

export const list = <T>(data: T[]): CollectionDto<T> => ({
  data,
  meta: {
    count: data.length,
    filterCount: data.length,
    totalCount: data.length,
  },
});
