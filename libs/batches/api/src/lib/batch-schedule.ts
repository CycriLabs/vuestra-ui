import { PropertyValues } from '@vuestra/properties/api';
import { BatchExecution } from './batch-execution';

/** A schedule that executes a job with fixed parameters. */
export interface BatchSchedule {
  id: string;
  name: string;
  jobName: string;
  jobDisplayName: string;
  /**
   * Quartz cron expression: second, minute, hour, day of month, month, day of
   * week and an optional year, e.g. `0 0 17 ? * MON-FRI`.
   */
  cronExpression: string;
  /** IANA time zone the cron expression is evaluated in. */
  timeZone: string;
  enabled: boolean;
  /** Values of the schedulable parameters; others get their default. */
  parameters: PropertyValues;
  /** `null` if disabled or the cron expression never fires again. */
  nextExecutionAt?: string | null;
  lastExecution?: BatchExecution | null;
  /** Local date-time without zone. */
  created: string;
  /** Local date-time without zone. */
  updated: string;
}

/** Changes a schedule; its job cannot change. */
export interface UpdateBatchScheduleDto {
  name: string;
  cronExpression: string;
  timeZone: string;
  enabled: boolean;
  /** Values of the schedulable parameters; empty values use the default. */
  parameters: PropertyValues;
}

export interface CreateBatchScheduleDto extends UpdateBatchScheduleDto {
  jobName: string;
}

/** Filters of the schedules, which are sorted by name and not paged. */
export interface BatchScheduleQueryParams {
  jobName?: string;
  enabled?: boolean;
}

/** Previews when a cron expression fires; validates it as well. */
export interface BatchNextExecutionsQueryParams {
  cronExpression: string;
  timeZone: string;
  /** 1 to 10, 5 by default. */
  count?: number;
}

export interface BatchScheduleNextExecutions {
  nextExecutions: string[];
}
