import { PropertyDefinition, PropertyValues } from '@vuestra/properties/api';
import { BatchExecution } from './batch-execution';

/**
 * Definition of a parameter of a batch job: a property definition whose `key`
 * is the parameter name (e.g. `startDate`) and whose `name` is its label.
 * Values are typed like property values: texts, numbers, booleans, ISO dates
 * (`'2026-11-12'`) and lists of option values.
 */
export type BatchJobParameter = PropertyDefinition & {
  /** Whether a schedule can set it; otherwise its default is used. */
  schedulable: boolean;
  /** Whether a manual start can set it; otherwise its default is used. */
  manuallyChangeable: boolean;
  /**
   * Only for TEXT: a Java regular expression the whole value must match, e.g.
   * a comma-separated list of UUIDs.
   */
  pattern?: string | null;
};

/** A batch job of the catalog with its schedules and last execution. */
export interface BatchJob {
  /** Technical id in kebab case, e.g. `exchange-rate-sync`. */
  jobName: string;
  displayName: string;
  description?: string | null;
  concurrentExecutionAllowed: boolean;
  parameters: BatchJobParameter[];
  /** The newest execution of the job. */
  lastExecution?: BatchExecution | null;
  scheduleCount: number;
  enabledScheduleCount: number;
  /** The earliest next execution of its enabled schedules. */
  nextExecutionAt?: string | null;
}

/**
 * Starts a job manually. Only parameters that can be changed manually are
 * sent; an empty value uses the default.
 */
export interface StartBatchJobDto {
  parameters: PropertyValues;
}
