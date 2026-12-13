import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  contentChild,
  contentChildren,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { Checkbox } from '../checkbox';
import { isTypingInForm } from '../hotkeys';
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
import { RowDetailDef } from './row-detail-def';
import { SelectionModel } from './selection-model';
import { TableImports } from './table';
import { TableColumns } from './table-columns';
import { TableStore } from './table-store';

/** Id of the implicit selection checkbox column. */
const SELECT_COLUMN = '__select';
/** Id of the implicit expand toggle column. */
const EXPAND_COLUMN = '__expand';
/** Id of the column spanning the details of an expanded row. */
const DETAIL_COLUMN = '__detail';

let nextId = 0;

/**
 * Column-driven table on top of `@angular/cdk/table`.
 *
 * Client-side by default: it sorts and pages `data` itself. Pass `totalItems`
 * to switch to server-side mode — the table then renders `data` untouched and
 * reports every sort/page change through `stateChange`.
 *
 * Rows become expandable when a `<ng-template vxRowDetailDef>` is given; it
 * renders the details below an expanded row.
 *
 * Content marked with `vxTableFooter` is shown at the start of the footer, in
 * front of the paginator, e.g. a summary.
 *
 * With a `store` (see `tableState()`), the table shows the columns the user
 * chose, offers a menu to choose them in the footer and takes page and sort
 * from the store, which it updates on every change.
 *
 * With `navigable`, the arrow keys move an active row anywhere on the page
 * (unless a button, link or menu has the focus), Enter emits it through
 * `rowActivate`, and left/right change the page while not typing in a field.
 */
@Component({
  selector: 'vx-data-table',
  imports: [
    TableImports,
    NgTemplateOutlet,
    RouterLink,
    TranslocoPipe,
    Checkbox,
    Icon,
    Paginator,
    TableColumns,
  ],
  template: `
    <div
      class="min-h-0 flex-1 overflow-auto"
      [class.opacity-60]="loading()"
      [class.pointer-events-none]="loading()"
    >
      <table
        cdk-table
        [dataSource]="rows()"
        [multiTemplateDataRows]="expandable()"
        [trackBy]="trackRow"
      >
        @if (expandable()) {
          <ng-container [cdkColumnDef]="expandColumn">
            <th *cdkHeaderCellDef cdk-header-cell class="w-10"></th>
            <td *cdkCellDef="let row" cdk-cell class="w-10">
              <button
                class="text-muted-foreground hover:text-foreground -mx-1 inline-flex cursor-pointer items-center rounded p-1"
                type="button"
                [attr.aria-controls]="detailId(row)"
                [attr.aria-expanded]="isExpanded(row)"
                [attr.aria-label]="'table.expand' | transloco"
                (click)="onToggleExpanded(row); $event.stopPropagation()"
              >
                <vx-icon size="s">
                  {{ isExpanded(row) ? 'expand_more' : 'chevron_right' }}
                </vx-icon>
              </button>
            </td>
          </ng-container>

          <ng-container [cdkColumnDef]="detailColumn">
            <td
              *cdkCellDef="let row"
              cdk-cell
              class="bg-(--table-detail-background)"
              [attr.colspan]="displayedColumns().length"
              [attr.id]="detailId(row)"
            >
              @if (isExpanded(row)) {
                <ng-container
                  *ngTemplateOutlet="
                    rowDetail()!.templateRef;
                    context: { $implicit: row, row: row }
                  "
                />
              }
            </td>
          </ng-container>
        }

        @if (selectable()) {
          <ng-container [cdkColumnDef]="selectColumn">
            <th *cdkHeaderCellDef cdk-header-cell class="w-10">
              @if (showSelectAll()) {
                <vx-checkbox
                  ariaLabel="Select all rows"
                  [checked]="allSelected()"
                  [indeterminate]="someSelected()"
                  (checkedChange)="onToggleAll($event)"
                />
              }
            </th>
            <td *cdkCellDef="let row" cdk-cell class="w-10">
              <vx-checkbox
                ariaLabel="Select row"
                [checked]="isSelected(row)"
                (checkedChange)="onToggleRow(row, $event)"
                (click)="$event.stopPropagation()"
              />
            </td>
          </ng-container>
        }

        @for (column of shownColumns(); track column.id) {
          <ng-container
            [cdkColumnDef]="column.id"
            [sticky]="!!column.sticky"
            [stickyEnd]="!!column.stickyEnd"
          >
            <th
              *cdkHeaderCellDef
              cdk-header-cell
              [align]="column.align ?? 'start'"
              [attr.aria-sort]="ariaSort(column)"
              [style.width]="column.width"
            >
              @if (column.sortable) {
                <button
                  class="group -mx-1 inline-flex cursor-pointer items-center gap-1 rounded px-1 py-1"
                  type="button"
                  (click)="onToggleSort(column)"
                >
                  {{ column.header | transloco }}
                  <vx-icon
                    size="s"
                    [class.group-hover:visible]="!isSorted(column)"
                    [class.invisible]="!isSorted(column)"
                  >
                    {{ sortIcon(column) }}
                  </vx-icon>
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
          [attr.data-active]="isActive(row) || null"
          [attr.data-selected]="isSelected(row)"
          (click)="rowClick.emit(row)"
        ></tr>
        @if (expandable()) {
          <!-- rendered for every row, so toggling needs no re-render of the table -->
          <tr
            *cdkRowDef="let row; columns: detailColumns"
            cdk-row
            class="[--table-row-hover-background:transparent]"
            [hidden]="!isExpanded(row)"
          ></tr>
        }

        <tr *cdkNoDataRow>
          <td
            class="text-muted-foreground px-3 py-10 text-center"
            [attr.colspan]="displayedColumns().length"
          >
            {{ (loading() ? loadingLabel() : emptyLabel()) | transloco }}
          </td>
        </tr>
      </table>
    </div>

    @if (showFooter()) {
      <div
        class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-3 py-2"
      >
        <ng-content select="[vxTableFooter]" />
        @if (store(); as store) {
          @if (store.columnChoices().length > 0) {
            <vx-table-columns [store]="store" />
          }
        }
        @if (showPaginator()) {
          <vx-paginator
            #paginator
            align="end"
            class="ms-auto"
            showPageSizeSelector
            [currentPage]="currentPage()"
            [disabled]="loading()"
            [pageSize]="currentPageSize()"
            [pageSizeOptions]="pageSizeOptions()"
            [totalItems]="total()"
            (page)="onPage($event)"
          />
        }
      </div>
    }
  `,
  host: {
    class: 'flex min-h-0 flex-col',
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class DataTable<T> {
  /** The columns; taken from the store, if there is one. */
  readonly columns = input<readonly TableColumn<T>[]>([]);
  /** Columns, page and sort, chosen by the user; see `tableState()`. */
  readonly store = input<TableStore<T>>();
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
  /** 1-based, like `vx-paginator`. */
  readonly pageIndex = input(1, { transform: numberAttribute });
  readonly pageSize = input(25, { transform: numberAttribute });
  readonly pageSizeOptions = input<number[]>([10, 25, 50, 100]);

  readonly sort = input<TableSort | null>(null);

  readonly selectable = input(false, { transform: booleanAttribute });
  readonly showSelectAll = input(true, { transform: booleanAttribute });
  /** Stable identity of a row. Defaults to the row object itself. */
  readonly rowId = input<(row: T) => unknown>();

  /** Moves an active row with the keyboard, see above. */
  readonly navigable = input(false, { transform: booleanAttribute });

  readonly emptyLabel = input('table.empty');
  readonly loadingLabel = input('table.loading');

  readonly selected = model<readonly T[]>([]);
  readonly stateChange = output<TableState>();
  readonly rowClick = output<T>();
  /** The active row on Enter, with `navigable`. */
  readonly rowActivate = output<T>();

  protected readonly selectColumn = SELECT_COLUMN;
  protected readonly expandColumn = EXPAND_COLUMN;
  protected readonly detailColumn = DETAIL_COLUMN;
  protected readonly detailColumns = [DETAIL_COLUMN];
  private readonly detailIdPrefix = `vx-data-table-${nextId++}-detail`;

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly paginator = viewChild<Paginator>('paginator');
  private readonly cellDefs = contentChildren(CellDef, { descendants: true });
  protected readonly rowDetail = contentChild(RowDetailDef, {
    descendants: true,
  });

  protected readonly expandable = computed(() => !!this.rowDetail());
  /** Ids (see {@link rowId}) of the expanded rows. */
  private readonly expanded = signal<ReadonlySet<unknown>>(new Set());

  private readonly serverSide = computed(() => this.totalItems() !== undefined);

  protected readonly shownColumns = computed(
    () => this.store()?.columns() ?? this.columns()
  );
  private readonly storeState = computed(() => this.store()?.state());

  protected readonly currentPage = linkedSignal(
    () => this.storeState()?.pageIndex ?? this.pageIndex()
  );
  protected readonly currentPageSize = linkedSignal(
    () => this.storeState()?.pageSize ?? this.pageSize()
  );
  protected readonly currentSort = linkedSignal(() => {
    const state = this.storeState();
    return state ? state.sort : this.sort();
  });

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

  /** Index of the active row in {@link rows}; the first one of a new page. */
  private readonly activeIndex = linkedSignal<T[], number>({
    source: this.rows,
    computation: rows => (rows.length > 0 ? 0 : -1),
  });

  protected readonly displayedColumns = computed(() => {
    const ids = this.shownColumns().map(column => column.id);

    return [
      ...(this.selectable() ? [SELECT_COLUMN] : []),
      ...(this.expandable() ? [EXPAND_COLUMN] : []),
      ...ids,
    ];
  });

  protected readonly showPaginator = computed(
    () => this.paginate() && this.total() > 0
  );
  // the columns can be chosen without rows, e.g. while nothing matches
  protected readonly showFooter = computed(
    () =>
      this.showPaginator() || (this.store()?.columnChoices().length ?? 0) > 0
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

  constructor() {
    afterRenderEffect({
      read: () => {
        if (this.navigable() && this.activeIndex() >= 0) {
          this.element.nativeElement
            .querySelector('tr[data-active]')
            ?.scrollIntoView?.({ block: 'nearest' });
        }
      },
    });
  }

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

  protected isExpanded(row: T): boolean {
    return this.expanded().has(this.selection().idOf(row));
  }

  protected detailId(row: T): string {
    return `${this.detailIdPrefix}-${this.rows().indexOf(row)}`;
  }

  protected onToggleExpanded(row: T): void {
    const id = this.selection().idOf(row);

    this.expanded.update(ids => {
      const next = new Set(ids);

      if (!next.delete(id)) {
        next.add(id);
      }

      return next;
    });
  }

  protected isSelected(row: T): boolean {
    return this.selection().isSelected(row);
  }

  protected isActive(row: T): boolean {
    return this.navigable() && this.rows()[this.activeIndex()] === row;
  }

  protected onKeydown(event: KeyboardEvent): void {
    const rows = this.rows();
    const target = event.target as HTMLElement | null;
    // buttons, links and menus (e.g. a row menu) handle their own keys
    if (
      !this.navigable() ||
      event.defaultPrevented ||
      rows.length === 0 ||
      target?.closest?.(
        'button, a, [role=menu], [role=listbox], [role=combobox], [role=dialog]'
      )
    ) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        this.activeIndex.update(index => (index + 1) % rows.length);
        break;
      case 'ArrowUp':
        this.activeIndex.update(
          index => (index - 1 + rows.length) % rows.length
        );
        break;
      case 'Enter': {
        const row = rows[this.activeIndex()];
        if (row !== undefined) {
          this.rowActivate.emit(row);
        }
        break;
      }
      case 'ArrowRight':
      case 'ArrowLeft':
        // left and right move the caret while typing
        if (isTypingInForm(event)) {
          return;
        }
        if (event.key === 'ArrowRight') {
          this.paginator()?.goToNextPage();
        } else {
          this.paginator()?.goToPreviousPage();
        }
        break;
      default:
        return;
    }
    event.preventDefault();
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
    const column = this.shownColumns().find(
      candidate => candidate.id === sort?.columnId
    );

    return sort && column ? sortRows(data, column, sort.direction) : [...data];
  }

  private emitState(): void {
    const state: TableState = {
      pageIndex: this.currentPage(),
      pageSize: this.currentPageSize(),
      sort: this.currentSort(),
    };
    this.store()?.setState(state);
    this.stateChange.emit(state);
  }
}
