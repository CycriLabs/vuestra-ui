import {
  BatchExecutionStatus,
  isBatchExecutionRunning,
} from '@vuestra/batches/api';

/** Interval to read running executions again. */
export const RUNNING_REFETCH_INTERVAL = 3_000;

/**
 * A `refetchInterval` that reads a query again while one of the statuses it
 * holds is running.
 */
export function refetchWhileRunning<T>(
  statuses: (data: T) => (BatchExecutionStatus | null | undefined)[]
) {
  return (query: { state: { data?: T } }): number | false => {
    const data = query.state.data;
    return data !== undefined && statuses(data).some(isBatchExecutionRunning)
      ? RUNNING_REFETCH_INTERVAL
      : false;
  };
}
