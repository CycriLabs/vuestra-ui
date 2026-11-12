import { computed } from '@angular/core';
import { SortParameter } from '@vuestra/backend/api';
import {
  BatchExecutionQueryParams,
  BatchExecutionSource,
  BatchExecutionSources,
  BatchExecutionStatus,
  BatchExecutionStatuses,
} from '@vuestra/batches/api';
import { TableSort, TableState } from '@vuestra/components/table';
import { addDays, format, isValid, parse } from 'date-fns';
import { linkedQueryParam } from '@vuestra/utilities/inject';

/** Names of the query parameters of the execution history. */
export const EXECUTIONS_PARAMS = {
  job: 'job',
  status: 'status',
  source: 'source',
  schedule: 'schedule',
  from: 'from',
  to: 'to',
  page: 'page',
  pageSize: 'pageSize',
  sort: 'sort',
} as const;

/** Columns of the history the backend sorts by. */
export const SORT_COLUMNS = [
  'executionId',
  'jobName',
  'status',
  'createTime',
  'startTime',
  'endTime',
] as const;

export const DEFAULT_SORT: TableSort = {
  columnId: 'createTime',
  direction: 'desc',
};
export const DEFAULT_PAGE_SIZE = 25;

/** Format of the days of the date filter in the URL, e.g. `2026-11-12`. */
const DAY_FORMAT = 'yyyy-MM-dd';

/** The filters of the history as kept in the URL. */
export interface BatchExecutionFilter {
  jobName: string | null;
  status: BatchExecutionStatus | null;
  source: BatchExecutionSource | null;
  scheduleId: string | null;
  /** First local day of the creation, inclusive. */
  from: Date | null;
  /** Last local day of the creation, inclusive. */
  to: Date | null;
}

export const EMPTY_FILTER: BatchExecutionFilter = {
  jobName: null,
  status: null,
  source: null,
  scheduleId: null,
  from: null,
  to: null,
};

function oneOf<T extends string>(values: readonly T[]) {
  return (value: string | null): T | null =>
    values.find(candidate => candidate === value) ?? null;
}

export function parseDay(value: string | null): Date | null {
  if (!value) {
    return null;
  }
  const day = parse(value, DAY_FORMAT, new Date());
  return isValid(day) ? day : null;
}

export function formatDay(day: Date): string {
  return format(day, DAY_FORMAT);
}

export function parseSort(value: string | null): TableSort | null {
  const [columnId, direction] = value?.split(',') ?? [];
  return SORT_COLUMNS.some(column => column === columnId) &&
    (direction === 'asc' || direction === 'desc')
    ? { columnId, direction }
    : null;
}

/**
 * The request of a page of the history. The days of the filter are local
 * days, so the creation is filtered from the start of the first day up to
 * the start of the day after the last one.
 */
export function toExecutionQueryParams(
  filter: BatchExecutionFilter,
  state: TableState
): BatchExecutionQueryParams {
  const { pageIndex, pageSize, sort } = state;
  return {
    jobName: filter.jobName ?? undefined,
    status: filter.status ?? undefined,
    source: filter.source ?? undefined,
    scheduleId: filter.scheduleId ?? undefined,
    createdFrom: filter.from ? filter.from.toISOString() : undefined,
    createdTo: filter.to ? addDays(filter.to, 1).toISOString() : undefined,
    $top: pageSize,
    $skip: (pageIndex - 1) * pageSize,
    $sort: sort
      ? [`${sort.columnId},${sort.direction}` as SortParameter]
      : undefined,
  };
}

/**
 * Filters, page and sort of the execution history, kept in the query
 * parameters so the history can be linked, e.g. filtered by a schedule.
 * Defaults are left out of the URL. Call in an injection context.
 */
export function batchExecutionsParams() {
  // set(null) removes a parameter, but leaves null in the signal; the
  // defaults are therefore applied by the computed signals below
  const job = linkedQueryParam<string | null>(EXECUTIONS_PARAMS.job);
  const status = linkedQueryParam<BatchExecutionStatus | null>(
    EXECUTIONS_PARAMS.status,
    { parse: oneOf(BatchExecutionStatuses) }
  );
  const source = linkedQueryParam<BatchExecutionSource | null>(
    EXECUTIONS_PARAMS.source,
    { parse: oneOf(BatchExecutionSources) }
  );
  const schedule = linkedQueryParam<string | null>(EXECUTIONS_PARAMS.schedule);
  const from = linkedQueryParam<Date | null>(EXECUTIONS_PARAMS.from, {
    parse: parseDay,
    stringify: (value: Date | null) => (value ? formatDay(value) : null),
  });
  const to = linkedQueryParam<Date | null>(EXECUTIONS_PARAMS.to, {
    parse: parseDay,
    stringify: (value: Date | null) => (value ? formatDay(value) : null),
  });
  const pageParam = linkedQueryParam<number | null>(EXECUTIONS_PARAMS.page, {
    parse: value => Number(value) || null,
  });
  const pageSizeParam = linkedQueryParam<number | null>(
    EXECUTIONS_PARAMS.pageSize,
    { parse: value => Number(value) || null }
  );
  const sortParam = linkedQueryParam<TableSort | null>(EXECUTIONS_PARAMS.sort, {
    parse: parseSort,
    stringify: (value: TableSort | null) =>
      value ? `${value.columnId},${value.direction}` : null,
  });

  const filter = computed<BatchExecutionFilter>(() => ({
    jobName: job() || null,
    status: status() ?? null,
    source: source() ?? null,
    scheduleId: schedule() || null,
    from: from() ?? null,
    to: to() ?? null,
  }));
  const state = computed<TableState>(() => ({
    pageIndex: Math.max(1, pageParam() ?? 1),
    pageSize: pageSizeParam() ?? DEFAULT_PAGE_SIZE,
    sort: sortParam() ?? DEFAULT_SORT,
  }));
  const filtered = computed(
    () => JSON.stringify(filter()) !== JSON.stringify(EMPTY_FILTER)
  );

  /** Changing a filter shows its first page. */
  function setFilter(change: Partial<BatchExecutionFilter>) {
    if ('jobName' in change) job.set(change.jobName || null);
    if ('status' in change) status.set(change.status ?? null);
    if ('source' in change) source.set(change.source ?? null);
    if ('scheduleId' in change) schedule.set(change.scheduleId || null);
    if ('from' in change) from.set(change.from ?? null);
    if ('to' in change) to.set(change.to ?? null);
    pageParam.set(null);
  }

  function setState({ pageIndex, pageSize, sort }: TableState) {
    pageParam.set(pageIndex > 1 ? pageIndex : null);
    pageSizeParam.set(pageSize !== DEFAULT_PAGE_SIZE ? pageSize : null);
    sortParam.set(
      !sort ||
        (sort.columnId === DEFAULT_SORT.columnId &&
          sort.direction === DEFAULT_SORT.direction)
        ? null
        : sort
    );
  }

  return {
    filter,
    state,
    filtered,
    setFilter,
    setState,
    resetFilter: () => setFilter(EMPTY_FILTER),
  };
}
