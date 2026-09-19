import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  TemplateRef,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { Checkbox } from '../checkbox';
import { Icon } from '../icon';
import { PageEvent, Paginator } from '../paginator';
import { CellDef } from './cell-def';
import {
  alignClass,
  cellText,
  nextSort,
  sortRows,
  TableColumn,
  TableSort,
  TableState,
} from './column';
import { SelectionModel } from './selection-model';
import { EAMX_TABLE } from './table';

/** Id of the implicit selection checkbox column. */
const SELECT_COLUMN = '__select';

/**
 * Column-driven table on top of `@angular/cdk/table`.
 *
 * Client-side by default: it sorts and pages `data` itself. Pass `totalItems`
 * to switch to server-side mode — the table then renders `data` untouched and
 * reports every sort/page change through `stateChange`.
 */
@Component({
  selector: 'eamx-data-table',
  imports: [
    EAMX_TABLE,
    NgTemplateOutlet,
    RouterLink,
    TranslocoPipe,
    Checkbox,
    Icon,
    Paginator,
  ],
  template: `
    <div
      class="min-h-0 flex-1 overflow-auto"
      [class.opacity-60]="loading()"
      [class.pointer-events-none]="loading()"
    >
      <table cdk-table [dataSource]="rows()" [trackBy]="trackRow">
        @if (selectable()) {
          <ng-container [cdkColumnDef]="selectColumn">
            <th *cdkHeaderCellDef cdk-header-cell class="w-10">
              @if (showSelectAll()) {
                <eamx-checkbox
                  ariaLabel="Select all rows"
                  [checked]="allSelected()"
                  [indeterminate]="someSelected()"
                  (checkedChange)="onToggleAll($event)"
                />
              }
            </th>
            <td *cdkCellDef="let row" cdk-cell class="w-10">
              <eamx-checkbox
                ariaLabel="Select row"
                [checked]="isSelected(row)"
                (checkedChange)="onToggleRow(row, $event)"
                (click)="$event.stopPropagation()"
              />
            </td>
          </ng-container>
        }

        @for (column of columns(); track column.id) {
          <ng-container
            [cdkColumnDef]="column.id"
            [sticky]="!!column.sticky"
            [stickyEnd]="!!column.stickyEnd"
          >
            <th
              *cdkHeaderCellDef
              cdk-header-cell
              [attr.aria-sort]="ariaSort(column)"
              [class]="align(column)"
              [style.width]="column.width"
            >
              @if (column.sortable) {
                <button
                  class="group -mx-1 inline-flex cursor-pointer items-center gap-1 rounded px-1 py-1"
                  type="button"
                  (click)="onToggleSort(column)"
                >
                  {{ column.header | transloco }}
                  <eamx-icon
                    size="s"
                    [class.group-hover:visible]="!isSorted(column)"
                    [class.invisible]="!isSorted(column)"
                  >
                    {{ sortIcon(column) }}
                  </eamx-icon>
                </button>
              } @else {
                {{ column.header | transloco }}
              }
            </th>
            <td
              *cdkCellDef="let row"
              cdk-cell
              [class]="align(column)"
              [style.width]="column.width"
            >
              @if (cellTemplate(column); as template) {
                <ng-container
                  *ngTemplateOutlet="
                    template;
                    context: { $implicit: row, row: row }
                  "
                />
              } @else if (column.link) {
                <a
                  class="text-primary hover:underline"
                  [routerLink]="link(column, row)"
                  (click)="$event.stopPropagation()"
                >
                  {{ text(column, row) }}
                </a>
              } @else {
                {{ text(column, row) }}
              }
            </td>
          </ng-container>
        }

        <tr *cdkHeaderRowDef="displayedColumns()" cdk-header-row></tr>
        <tr
          *cdkRowDef="let row; columns: displayedColumns()"
          cdk-row
          [attr.data-selected]="isSelected(row)"
          (click)="rowClick.emit(row)"
        ></tr>

        <tr *cdkNoDataRow>
          <td
            class="text-on-muted px-3 py-10 text-center"
            [attr.colspan]="displayedColumns().length"
          >
            {{ (loading() ? loadingLabel() : emptyLabel()) | transloco }}
          </td>
        </tr>
      </table>
    </div>

    @if (showPaginator()) {
      <eamx-paginator
        align="end"
        class="border-t px-3 py-2"
        showPageSizeSelector
        [currentPage]="currentPage()"
        [disabled]="loading()"
        [pageSize]="currentPageSize()"
        [pageSizeOptions]="pageSizeOptions()"
        [totalItems]="total()"
        (page)="onPage($event)"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-0 flex-col' },
})
export class DataTable<T> {
  readonly columns = input.required<readonly TableColumn<T>[]>();
  readonly data = input<readonly T[]>([]);

  /**
   * Total number of rows on the server. Setting it switches the table to
   * server-side mode: `data` is rendered as given and every sort or page
   * change is reported through {@link stateChange} instead of being applied
   * locally.
   */
  readonly totalItems = input<number | undefined>(undefined);

  readonly loading = input(false, { transform: booleanAttribute });
  readonly paginate = input(true, { transform: booleanAttribute });
  /** 1-based, like `eamx-paginator`. */
  readonly pageIndex = input(1, { transform: numberAttribute });
  readonly pageSize = input(25, { transform: numberAttribute });
  readonly pageSizeOptions = input<number[]>([10, 25, 50, 100]);

  readonly sort = input<TableSort | null>(null);

  readonly selectable = input(false, { transform: booleanAttribute });
  readonly showSelectAll = input(true, { transform: booleanAttribute });
  /** Stable identity of a row. Defaults to the row object itself. */
  readonly rowId = input<(row: T) => unknown>();

  readonly emptyLabel = input('table.empty');
  readonly loadingLabel = input('table.loading');

  readonly selected = model<readonly T[]>([]);
  readonly stateChange = output<TableState>();
  readonly rowClick = output<T>();

  protected readonly selectColumn = SELECT_COLUMN;

  private readonly cellDefs = contentChildren(CellDef, { descendants: true });

  private readonly serverSide = computed(() => this.totalItems() !== undefined);

  protected readonly currentPage = linkedSignal(() => this.pageIndex());
  protected readonly currentPageSize = linkedSignal(() => this.pageSize());
  protected readonly currentSort = linkedSignal(() => this.sort());

  protected readonly total = computed(
    () => this.totalItems() ?? this.data().length
  );

  protected readonly rows = computed(() => {
    const data = this.data();

    if (this.serverSide()) {
      return data as T[];
    }

    const sorted = this.sortedRows(data);

    if (!this.paginate()) {
      return sorted;
    }

    const size = this.currentPageSize();
    const start = (this.currentPage() - 1) * size;

    return sorted.slice(start, start + size);
  });

  protected readonly displayedColumns = computed(() => {
    const ids = this.columns().map(column => column.id);

    return this.selectable() ? [SELECT_COLUMN, ...ids] : ids;
  });

  protected readonly showPaginator = computed(
    () => this.paginate() && this.total() > 0
  );

  private readonly selection = computed(
    () => new SelectionModel(this.selected(), this.rowId())
  );

  protected readonly allSelected = computed(() => {
    const rows = this.rows();

    return rows.length > 0 && rows.every(row => this.isSelected(row));
  });

  protected readonly someSelected = computed(
    () => !this.allSelected() && this.rows().some(row => this.isSelected(row))
  );

  protected readonly trackRow = (_index: number, row: T) =>
    this.selection().idOf(row);

  protected text(column: TableColumn<T>, row: T): string {
    return cellText(column, row);
  }

  protected link(column: TableColumn<T>, row: T): string | unknown[] {
    return column.link ? column.link(row) : [];
  }

  protected cellTemplate(column: TableColumn<T>): TemplateRef<unknown> | null {
    const id = column.template;

    if (!id) {
      return null;
    }

    const match = this.cellDefs().find(def => def.columnId() === id);

    return match ? match.templateRef : null;
  }

  protected align(column: TableColumn<T>): string {
    return alignClass(column);
  }

  protected isSorted(column: TableColumn<T>): boolean {
    return this.currentSort()?.columnId === column.id;
  }

  protected sortIcon(column: TableColumn<T>): string {
    return this.currentSort()?.direction === 'desc' && this.isSorted(column)
      ? 'arrow_downward'
      : 'arrow_upward';
  }

  protected ariaSort(column: TableColumn<T>): string | null {
    if (!column.sortable) {
      return null;
    }

    if (!this.isSorted(column)) {
      return 'none';
    }

    return this.currentSort()?.direction === 'desc'
      ? 'descending'
      : 'ascending';
  }

  protected isSelected(row: T): boolean {
    return this.selection().isSelected(row);
  }

  protected onToggleSort(column: TableColumn<T>): void {
    this.currentSort.set(nextSort(this.currentSort(), column.id));

    // Sorting invalidates the current offset.
    this.currentPage.set(1);
    this.emitState();
  }

  protected onPage(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.currentPageSize.set(event.pageSize);
    this.emitState();
  }

  protected onToggleRow(row: T, checked: boolean): void {
    this.selected.set(this.selection().toggle(row, checked));
  }

  protected onToggleAll(checked: boolean): void {
    if (!checked) {
      this.selected.set([]);
      return;
    }

    this.selected.set([...this.rows()]);
  }

  private sortedRows(data: readonly T[]): T[] {
    const sort = this.currentSort();
    const column = this.columns().find(
      candidate => candidate.id === sort?.columnId
    );

    return sort && column ? sortRows(data, column, sort.direction) : [...data];
  }

  private emitState(): void {
    this.stateChange.emit({
      pageIndex: this.currentPage(),
      pageSize: this.currentPageSize(),
      sort: this.currentSort(),
    });
  }
}
