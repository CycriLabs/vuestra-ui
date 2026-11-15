import {
  BatchExecution,
  BatchExecutionDetails,
  BatchJob,
  BatchJobParameter,
  BatchSchedule,
} from '@vuestra/batches/api';
import { ApiErrorDetailDto, CollectionDto } from '@vuestra/backend/api';

/** Base URL of the business endpoints in specs. */
export const API = 'https://api.cycrilabs.com/api/business';

export const parameter = (
  extra: Partial<BatchJobParameter>
): BatchJobParameter =>
  ({
    key: 'startDate',
    name: 'Start date',
    type: 'DATE',
    required: false,
    position: 0,
    schedulable: true,
    manuallyChangeable: true,
    ...extra,
  }) as BatchJobParameter;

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
    parameter({ key: 'startDate', name: 'Start date' }),
    parameter({ key: 'endDate', name: 'End date', position: 1 }),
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

type InvalidRequestDetail = Partial<ApiErrorDetailDto> & { detail: string };

/**
 * The answer to a rejected batch command (status 400): the platform's API
 * error with one detail per problem.
 */
export const invalidRequest = (
  ...details: (string | InvalidRequestDetail)[]
) => {
  const all = details.map(detail =>
    typeof detail === 'string' ? { detail } : detail
  );
  return {
    statusCode: 400,
    reasonPhrase: 'Bad Request',
    family: 'CLIENT_ERROR',
    errorCode: 'INVALID_BATCH_REQUEST',
    message: all.map(({ detail }) => detail).join(' '),
    details: all.map(detail => ({
      errorCode: 'INVALID_BATCH_REQUEST',
      ...detail,
    })),
  };
};
