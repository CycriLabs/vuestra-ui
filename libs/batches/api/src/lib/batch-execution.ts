import { CollectionRequestDto } from '@vuestra/backend/api';

export const BatchExecutionStatuses = [
  'STARTING',
  'STARTED',
  'STOPPING',
  'STOPPED',
  'FAILED',
  'COMPLETED',
  'ABANDONED',
] as const;
export type BatchExecutionStatus = (typeof BatchExecutionStatuses)[number];

/** Statuses of an execution that has not finished yet. */
export const RUNNING_BATCH_EXECUTION_STATUSES: readonly BatchExecutionStatus[] =
  ['STARTING', 'STARTED', 'STOPPING'];

/** Whether an execution with the status has not finished yet. */
export function isBatchExecutionRunning(
  status: BatchExecutionStatus | null | undefined
): boolean {
  return !!status && RUNNING_BATCH_EXECUTION_STATUSES.includes(status);
}

export const BatchExecutionSources = ['MANUAL', 'SCHEDULED'] as const;
export type BatchExecutionSource = (typeof BatchExecutionSources)[number];

/**
 * An execution of a batch job. Timestamps are ISO instants in UTC, `null`
 * while unknown.
 */
export interface BatchExecution {
  executionId: number;
  jobName: string;
  /** Falls back to the job name for jobs that no longer exist. */
  jobDisplayName: string;
  /** `null` for executions without a recorded origin. */
  source?: BatchExecutionSource | null;
  /** Set for scheduled executions and for executing a schedule now. */
  scheduleId?: string | null;
  /** `null` if the schedule was deleted. */
  scheduleName?: string | null;
  /** User who started it manually; `null` for scheduled executions. */
  startedBy?: string | null;
  status: BatchExecutionStatus;
  /** E.g. `COMPLETED`, `COMPLETED_WITH_FAILURES`, `FAILED` or `STOPPED`. */
  exitStatus?: string | null;
  /** When the start was requested. */
  createTime: string;
  startTime?: string | null;
  endTime?: string | null;
  /** End minus start, or now minus start while running; `null` before. */
  durationMillis?: number | null;
}

export interface BatchStepExecution {
  stepExecutionId: number;
  stepName: string;
  status: BatchExecutionStatus;
  exitStatus?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  durationMillis?: number | null;
  readCount: number;
  writeCount: number;
  commitCount: number;
  rollbackCount: number;
  readSkipCount: number;
  processSkipCount: number;
  filterCount: number;
  writeSkipCount: number;
  failure?: string | null;
}

/** A business object the execution could not process. */
export interface BatchFailedItem {
  reference: string;
  message: string;
}

/** Business statistics a job recorded, e.g. the processed rates. */
export interface BatchExecutionStatistics {
  fetched: number;
  processed: number;
  failed: number;
  skipped: number;
  /** The first 100 failures. */
  failedItems: BatchFailedItem[];
  /** Whether there were more failures than listed. */
  failedItemsTruncated: boolean;
}

export interface BatchExecutionDetails extends BatchExecution {
  parameters: Record<string, string>;
  /** Message and stack trace of the failed step, up to about 2 KB. */
  failure?: string | null;
  steps: BatchStepExecution[];
  /** `null` if the job recorded none. */
  statistics?: BatchExecutionStatistics | null;
  /** Whether it is running and can be stopped. */
  stoppable: boolean;
  /**
   * Whether it failed or was stopped and is the newest execution of its
   * job instance.
   */
  restartable: boolean;
  /** The execution this one restarted. */
  restartedExecutionId?: number | null;
}

/**
 * Filters of the execution history; all given filters must match. Sortable
 * with `$sort` by `executionId`, `jobName`, `status`, `createTime`,
 * `startTime` and `endTime`; newest first by default.
 */
export interface BatchExecutionQueryParams extends CollectionRequestDto {
  jobName?: string;
  status?: BatchExecutionStatus;
  source?: BatchExecutionSource;
  scheduleId?: string;
  /** Instant, inclusive. */
  createdFrom?: string;
  /** Instant, exclusive. */
  createdTo?: string;
}
