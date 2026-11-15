import { computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SortParameter } from '@vuestra/backend/api';
import {
  BatchExecutionQueryParams,
  BatchExecutionSource,
  BatchExecutionSources,
  BatchExecutionStatus,
  BatchExecutionStatuses,
} from '@vuestra/batches/api';
import {
  dateRangeFilter,
  filterState,
  FilterValues,
  selectFilter,
  valueFilter,
} from '@vuestra/components/filter-bar';
import { FilterOption } from '@vuestra/components/filter-chip';
import { TableSort, TableState } from '@vuestra/components/table';
import { TranslocoService } from '@vuestra/core/i18n';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { addDays } from 'date-fns';

const I18N = 'batches.sec-executions';

/** Names of the query parameters of the page and sort of the history. */
export const EXECUTIONS_PARAMS = {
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

/** The options of the filters, translated or loaded by the page. */
export interface BatchExecutionFilterOptions {
  jobs: () => readonly FilterOption<string>[];
  statuses: () => readonly FilterOption<BatchExecutionStatus>[];
  sources: () => readonly FilterOption<BatchExecutionSource>[];
}

/**
 * The filters of the history: job, status, source, the days the executions
 * were started and the schedule, which links from a schedule set.
 */
export function batchExecutionFilters(options: BatchExecutionFilterOptions) {
  return {
    job: selectFilter({ label: `${I18N}.job`, options: options.jobs }),
    status: selectFilter({
      label: `${I18N}.status`,
      options: options.statuses,
      values: BatchExecutionStatuses,
    }),
    source: selectFilter({
      label: `${I18N}.source`,
      options: options.sources,
      values: BatchExecutionSources,
    }),
    started: dateRangeFilter({ label: `${I18N}.started` }),
    schedule: valueFilter(),
  };
}

export type BatchExecutionFilter = FilterValues<
  ReturnType<typeof batchExecutionFilters>
>;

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
  const { start, end } = filter.started ?? {};
  return {
    jobName: filter.job ?? undefined,
    status: filter.status ?? undefined,
    source: filter.source ?? undefined,
    scheduleId: filter.schedule ?? undefined,
    createdFrom: start ? start.toISOString() : undefined,
    createdTo: end ? addDays(end, 1).toISOString() : undefined,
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
 *
 * @param jobs the jobs to filter by, e.g. loaded by the page
 */
export function batchExecutionsParams(
  jobs: () => readonly FilterOption<string>[]
) {
  const transloco = inject(TranslocoService);
  const lang = toSignal(transloco.langChanges$, {
    initialValue: transloco.getActiveLang(),
  });
  // translated again when the language changes
  const translated =
    <T extends string>(values: readonly T[], group: string) =>
    () => {
      lang();
      return values.map(value => ({
        value,
        label: transloco.translate(`batches.${group}.${value}`),
      }));
    };

  // set(null) removes a parameter, but leaves null in the signal; the
  // defaults are therefore applied by the computed signals below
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

  /** Changing a filter shows the first page. */
  const options: BatchExecutionFilterOptions = {
    jobs,
    statuses: translated(BatchExecutionStatuses, 'statuses'),
    sources: translated(BatchExecutionSources, 'sources'),
  };
  const filters = filterState(batchExecutionFilters(options), {
    onChange: () => pageParam.set(null),
  });
  const state = computed<TableState>(() => ({
    pageIndex: Math.max(1, pageParam() ?? 1),
    pageSize: pageSizeParam() ?? DEFAULT_PAGE_SIZE,
    sort: sortParam() ?? DEFAULT_SORT,
  }));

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

  return { filters, state, setState };
}
