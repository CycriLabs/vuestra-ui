import { formatDate as ngFormatDate } from '@angular/common';

export type SortDirection = 'asc' | 'desc';

export interface TableSort {
  /** Id of the column the data is sorted by. */
  readonly columnId: string;
  readonly direction: SortDirection;
}

/** The part of the table state a server-side data source needs. */
export interface TableState {
  /** 1-based page number. */
  readonly pageIndex: number;
  readonly pageSize: number;
  readonly sort: TableSort | null;
}

export type CellAlign = 'start' | 'center' | 'end';

export interface TableColumn<T> {
  /** Unique id of the column. Doubles as the property name of `T` by default. */
  readonly id: string;
  /** Header label. Translated with transloco, so an i18n key works as well. */
  readonly header: string;
  /** Reads the raw cell value from a row. Defaults to `row[id]`. */
  readonly value?: (row: T) => unknown;
  /** Turns the raw value into the displayed text. Defaults to `String(value)`. */
  readonly format?: (value: unknown, row: T) => string;
  /** Renders the cell as a router link pointing at the returned target. */
  readonly link?: (row: T) => string | unknown[];
  /**
   * Id of an `<ng-template vxCellDef="...">` that renders this cell. Takes
   * precedence over `link` and `format`.
   */
  readonly template?: string;
  readonly sortable?: boolean;
  readonly align?: CellAlign;
  /** Any CSS width, e.g. `'6rem'`. */
  readonly width?: string;
  /**
   * Pins the column to the start (or end) of a horizontally scrolling table.
   * A pinned column needs an opaque background, e.g. `class: 'bg-background'`
   * on the cell, so the scrolling columns do not show through.
   */
  readonly sticky?: boolean;
  readonly stickyEnd?: boolean;
  /**
   * Always shown at its place, e.g. the name of a row; the other columns of a
   * table with a store can be shown, hidden and moved by the user.
   */
  readonly required?: boolean;
  /** Hidden until the user shows it, in a table with a store. */
  readonly hidden?: boolean;
}

/** Reads the value of `column` from `row`. */
export function cellValue<T>(column: TableColumn<T>, row: T): unknown {
  if (column.value) {
    return column.value(row);
  }

  return (row as Record<string, unknown>)?.[column.id];
}

/** Reads and formats the value of `column` for display. */
export function cellText<T>(column: TableColumn<T>, row: T): string {
  const value = cellValue(column, row);

  if (column.format) {
    return column.format(value, row);
  }

  if (value === null || value === undefined) {
    return '';
  }

  return String(value);
}

export function formatNumber(value: unknown): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  const parsed = Number(value);

  return isNaN(parsed) ? '' : Number(parsed.toFixed(2)).toString();
}

export function formatDate(value: unknown): string {
  if (!value || (typeof value !== 'string' && typeof value !== 'number')) {
    return '';
  }

  return ngFormatDate(value, 'yyyy-MM-dd HH:mm:ss ZZZ', 'en-US');
}

type ColumnOptions<T> = Omit<TableColumn<T>, 'id' | 'header'>;

/** A plain, sortable text column. */
export function textColumn<T, K extends keyof T & string>(
  id: K,
  header: string,
  options: ColumnOptions<T> = {}
): TableColumn<T> {
  return { id, header, sortable: true, ...options };
}

/** A right-aligned column formatted with two decimals. */
export function numberColumn<T, K extends keyof T & string>(
  id: K,
  header: string,
  options: ColumnOptions<T> = {}
): TableColumn<T> {
  return {
    ...textColumn<T, K>(id, header, options),
    align: 'end',
    format: formatNumber,
    ...options,
  };
}

/** A column formatted as `yyyy-MM-dd HH:mm:ss ZZZ`. */
export function dateColumn<T, K extends keyof T & string>(
  id: K,
  header: string,
  options: ColumnOptions<T> = {}
): TableColumn<T> {
  return {
    ...textColumn<T, K>(id, header, options),
    format: formatDate,
    ...options,
  };
}

/** A column whose text links to `link(row)`. */
export function linkColumn<T, K extends keyof T & string>(
  id: K,
  header: string,
  link: (row: T) => string | unknown[],
  options: ColumnOptions<T> = {}
): TableColumn<T> {
  return { ...textColumn<T, K>(id, header, options), link, ...options };
}

/**
 * A column rendered by `<ng-template vxCellDef="<id>" let-row>`. The template
 * id defaults to the column id.
 */
export function templateColumn<T>(
  id: string,
  header: string,
  options: ColumnOptions<T> = {}
): TableColumn<T> {
  return { id, header, template: id, ...options };
}

/** Sorts `data` by `column` without mutating the input. */
export function sortRows<T>(
  data: readonly T[],
  column: TableColumn<T>,
  direction: SortDirection
): T[] {
  const factor = direction === 'desc' ? -1 : 1;

  return [...data].sort((left, right) => {
    const leftValue = cellValue(column, left);
    const rightValue = cellValue(column, right);

    if (leftValue === rightValue) {
      return 0;
    }

    // Empty cells sort last, independent of the direction.
    if (leftValue === null || leftValue === undefined) {
      return 1;
    }

    if (rightValue === null || rightValue === undefined) {
      return -1;
    }

    return (leftValue < rightValue ? -1 : 1) * factor;
  });
}

/** Tailwind text alignment class for a column. */
export function alignClass<T>(column: TableColumn<T>): string {
  switch (column.align) {
    case 'center':
      return 'text-center';
    case 'end':
      return 'text-end';
    default:
      return 'text-start';
  }
}

/** Cycles a column through ascending → descending → unsorted. */
export function nextSort(
  current: TableSort | null,
  columnId: string
): TableSort | null {
  if (current?.columnId !== columnId) {
    return { columnId, direction: 'asc' };
  }

  return current.direction === 'asc' ? { columnId, direction: 'desc' } : null;
}
