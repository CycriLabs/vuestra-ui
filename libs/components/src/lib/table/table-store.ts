import {
  computed,
  DestroyRef,
  inject,
  Signal,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { FilterDefinitions } from '../filter-bar/filter-definitions';
import { filterState, FilterState } from '../filter-bar/filter-state';
import { TableColumnSettings, TableSettingsStorage } from '../table-settings';
import { TableColumn, TableSort, TableState } from './column';

export interface TableStoreConfig<T, D extends FilterDefinitions> {
  /**
   * Id of the table, under which the chosen columns are kept, e.g.
   * `projects.issues`; tables with the same id share them.
   */
  id: string;
  /**
   * All columns in their default order. The columns the user may show, hide
   * and move take the place of the first of them; required columns keep
   * theirs.
   */
  columns: readonly TableColumn<T>[];
  /** The filters of the table, e.g. shown by `vx-filter-bar`. */
  filters?: D;
  /**
   * Keeps filters, page and sort in the query parameters, so they survive
   * reloads and can be linked. `true` by default.
   */
  url?: boolean;
  /** 25 by default. */
  pageSize?: number;
  /** The sort without query parameter; unsorted by default. */
  sort?: TableSort | null;
  /** Called after the filters, the page or the sort changed. */
  onChange?: () => void;
}

/** A column the user may show, hide and move. */
export interface ColumnChoice<T> {
  readonly column: TableColumn<T>;
  readonly visible: boolean;
}

/**
 * The state of a table: its filters, page, sort and the columns the user
 * chose. Bind it to `vx-data-table`, which then shows the chosen columns and
 * a menu to choose them; map the filters and the state to the request.
 */
export interface TableStore<
  T,
  D extends FilterDefinitions = FilterDefinitions,
> {
  readonly id: string;
  readonly filters: FilterState<D>;
  /** Page and sort; the first page after a change of the filters. */
  readonly state: Signal<TableState>;
  setState(state: TableState): void;
  /** The shown columns, in their order. */
  readonly columns: Signal<readonly TableColumn<T>[]>;
  /** The columns the user may show, hide and move, in their order. */
  readonly columnChoices: Signal<readonly ColumnChoice<T>[]>;
  /** Whether the user chose other columns than the default ones. */
  readonly customized: Signal<boolean>;
  /** Shows a hidden column, or hides a shown one. */
  toggleColumn(id: string): void;
  /** Moves a column from one place among the choices to another. */
  moveColumn(from: number, to: number): void;
  /** Shows the default columns again. */
  resetColumns(): void;
}

/** Query parameters of the page and the sort; the filters keep their keys. */
export const TABLE_PARAMS = {
  page: 'page',
  pageSize: 'pageSize',
  sort: 'sort',
} as const;

/** The filters of a table without filters. */
export type NoFilters = Record<never, never>;

const DEFAULT_PAGE_SIZE = 25;
/** The sort parameter of an unsorted table with a default sort. */
const UNSORTED = 'none';

interface RawValue {
  (): string | null;
  set(value: string | null): void;
}

/**
 * The state of a table, by default kept in the query parameters, and the
 * columns the user chose, kept by {@link TableSettingsStorage}. Call in an
 * injection context.
 *
 * @example
 * readonly table = tableState({
 *   id: 'projects.issues',
 *   columns: ISSUE_COLUMNS,
 *   filters: { type: multiSelectFilter({ label: 'type', options }) },
 * });
 *
 * readonly request = computed(() =>
 *   toRequest(this.table.filters.value(), this.table.state())
 * );
 */
export function tableState<T, const D extends FilterDefinitions = NoFilters>(
  config: TableStoreConfig<T, D>
): TableStore<T, D> {
  const storage = inject(TableSettingsStorage);
  const destroyRef = inject(DestroyRef);
  const url = config.url !== false;
  const defaultPageSize = config.pageSize ?? DEFAULT_PAGE_SIZE;
  const defaultSort = config.sort ?? null;

  const raw = (param: string): RawValue =>
    url ? linkedQueryParam<string>(param) : signal<string | null>(null);
  const pageParam = raw(TABLE_PARAMS.page);
  const pageSizeParam = raw(TABLE_PARAMS.pageSize);
  const sortParam = raw(TABLE_PARAMS.sort);

  const filters = filterState(config.filters ?? ({} as D), {
    url,
    onChange: () => {
      pageParam.set(null);
      config.onChange?.();
    },
  });

  const sortable = new Set(
    config.columns.filter(column => column.sortable).map(column => column.id)
  );
  const state = computed<TableState>(() => ({
    pageIndex: positive(pageParam()) ?? 1,
    pageSize: positive(pageSizeParam()) ?? defaultPageSize,
    sort: parseSort(sortParam(), sortable, defaultSort),
  }));

  function setState(next: TableState) {
    const current = untracked(state);
    if (
      current.pageIndex === next.pageIndex &&
      current.pageSize === next.pageSize &&
      sortKey(current.sort) === sortKey(next.sort)
    ) {
      return;
    }
    pageParam.set(next.pageIndex > 1 ? String(next.pageIndex) : null);
    pageSizeParam.set(
      next.pageSize !== defaultPageSize ? String(next.pageSize) : null
    );
    sortParam.set(
      sortKey(next.sort) === sortKey(defaultSort)
        ? null
        : (sortKey(next.sort) ?? UNSORTED)
    );
    config.onChange?.();
  }

  const columns = tableColumns(config.columns, storage, config.id, destroyRef);

  return { id: config.id, filters, state, setState, ...columns };
}

/** The chosen columns, loaded from and kept by the storage. */
function tableColumns<T>(
  all: readonly TableColumn<T>[],
  storage: TableSettingsStorage,
  tableId: string,
  destroyRef: DestroyRef
) {
  const choosable = all.filter(column => !column.required);
  const byId = new Map(choosable.map(column => [column.id, column]));
  const defaults: TableColumnSettings = {
    order: choosable.map(column => column.id),
    visible: choosable
      .filter(column => !column.hidden)
      .map(column => column.id),
  };

  /** The choice of the user; `null` for the default columns. */
  const settings = signal<TableColumnSettings | null>(null);
  let changed = false;
  storage
    .load(tableId)
    .pipe(takeUntilDestroyed(destroyRef))
    .subscribe(loaded => {
      // a choice made while loading wins
      if (!changed) {
        settings.set(loaded);
      }
    });

  // known columns in the chosen order; new ones at their default place
  const effective = computed<TableColumnSettings>(() => {
    const chosen = settings();
    if (!chosen) {
      return defaults;
    }
    const known = chosen.order.filter(id => byId.has(id));
    const added = defaults.order.filter(id => !chosen.order.includes(id));
    return {
      order: [...known, ...added],
      visible: [
        ...chosen.visible.filter(id => byId.has(id)),
        ...added.filter(id => defaults.visible.includes(id)),
      ],
    };
  });

  const columnChoices = computed<readonly ColumnChoice<T>[]>(() => {
    const { order, visible } = effective();
    return order.map(id => ({
      column: byId.get(id) as TableColumn<T>,
      visible: visible.includes(id),
    }));
  });

  const columns = computed<readonly TableColumn<T>[]>(() => {
    const chosen = columnChoices()
      .filter(choice => choice.visible)
      .map(choice => choice.column);
    const first = all.findIndex(column => !column.required);
    return all.flatMap((column, index) =>
      column.required ? [column] : index === first ? chosen : []
    );
  });

  function choose(next: TableColumnSettings | null) {
    changed = true;
    settings.set(next);
    storage
      .save(tableId, next)
      // the choice then lasts until the page is left
      .subscribe({ error: () => undefined });
  }

  return {
    columns,
    columnChoices,
    customized: computed(() => settings() !== null),
    toggleColumn: (id: string) => {
      const { order, visible } = untracked(effective);
      choose({
        order,
        visible: visible.includes(id)
          ? visible.filter(shown => shown !== id)
          : [...visible, id],
      });
    },
    moveColumn: (from: number, to: number) => {
      const { order, visible } = untracked(effective);
      if (from === to || !order[from] || !order[to]) {
        return;
      }
      const moved = [...order];
      moved.splice(to, 0, ...moved.splice(from, 1));
      choose({ order: moved, visible });
    },
    resetColumns: () => choose(null),
  };
}

function positive(value: string | null): number | null {
  const number = Number(value);
  return value && Number.isInteger(number) && number > 0 ? number : null;
}

/** The sort of e.g. `title,asc`; unknown columns give the default sort. */
function parseSort(
  value: string | null,
  sortable: ReadonlySet<string>,
  defaultSort: TableSort | null
): TableSort | null {
  if (value === UNSORTED) {
    return null;
  }
  const [columnId, direction] = value?.split(',') ?? [];
  return sortable.has(columnId) && (direction === 'asc' || direction === 'desc')
    ? { columnId, direction }
    : defaultSort;
}

function sortKey(sort: TableSort | null): string | null {
  return sort ? `${sort.columnId},${sort.direction}` : null;
}
