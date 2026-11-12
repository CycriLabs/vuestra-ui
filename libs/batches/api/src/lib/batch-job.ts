import { BatchExecution } from './batch-execution';

export const BatchJobParameterTypes = [
  'STRING',
  'INTEGER',
  'DECIMAL',
  'BOOLEAN',
  'DATE',
  'DATETIME',
] as const;
export type BatchJobParameterType = (typeof BatchJobParameterTypes)[number];

/**
 * Definition of a parameter of a batch job. Values of all types are strings:
 * INTEGER `'42'`, DECIMAL `'12.5'`, BOOLEAN `'true'`/`'false'`, DATE
 * `'2026-11-12'` and DATETIME an instant with offset, e.g.
 * `'2026-11-12T08:00:00Z'`.
 */
export interface BatchJobParameter {
  /** Key of the parameter in the parameter maps. */
  name: string;
  label: string;
  description?: string | null;
  type: BatchJobParameterType;
  required: boolean;
  defaultValue?: string | null;
  /** Inclusive lower bound of numbers, dates and instants, as a value. */
  min?: string | null;
  /** Inclusive upper bound of numbers, dates and instants, as a value. */
  max?: string | null;
  /** Only for STRING. */
  maxLength?: number | null;
  /** Only for STRING: a Java regular expression the whole value must match. */
  pattern?: string | null;
  /** Only for STRING: the values to choose from; empty for any value. */
  allowedValues: string[];
  /** Whether a schedule can set it; otherwise its default is used. */
  schedulable: boolean;
  /** Whether a manual start can set it; otherwise its default is used. */
  manuallyChangeable: boolean;
}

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
 * sent; a blank value uses the default.
 */
export interface StartBatchJobDto {
  parameters: Record<string, string>;
}
