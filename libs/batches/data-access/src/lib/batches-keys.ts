import {
  BatchExecutionQueryParams,
  BatchNextExecutionsQueryParams,
  BatchScheduleQueryParams,
} from '@vuestra/batches/api';

/**
 * Query keys of the batch management. Invalidating `jobs()` also refreshes
 * the job details, `executions()` the history and the execution details,
 * `schedules()` the schedule lists and details.
 */
export const BATCHES_KEYS = {
  all: () => ['batches'] as const,
  jobs: () => [...BATCHES_KEYS.all(), 'jobs'] as const,
  job: (jobName: string) => [...BATCHES_KEYS.jobs(), jobName] as const,
  executions: () => [...BATCHES_KEYS.all(), 'executions'] as const,
  executionList: (params: BatchExecutionQueryParams) =>
    [...BATCHES_KEYS.executions(), 'list', params] as const,
  execution: (executionId: number) =>
    [...BATCHES_KEYS.executions(), executionId] as const,
  schedules: () => [...BATCHES_KEYS.all(), 'schedules'] as const,
  scheduleList: (params: BatchScheduleQueryParams) =>
    [...BATCHES_KEYS.schedules(), 'list', params] as const,
  schedule: (id: string) => [...BATCHES_KEYS.schedules(), id] as const,
  nextExecutions: (params: BatchNextExecutionsQueryParams) =>
    [...BATCHES_KEYS.all(), 'next-executions', params] as const,
};
