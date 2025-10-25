import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { translate } from '@eam-js/core/i18n';
import {
  ColDef,
  GetRowIdFunc,
  GridApi,
  GridReadyEvent,
  IDatasource,
  type RowModelType,
  RowSelectionOptions,
  themeMaterial,
} from './interfaces';

@Component({
  selector: 'eamx-data-grid',
  standalone: false,
  template: `
    <ag-grid-angular
      class="ag-theme-material h-100"
      [columnDefs]="translatedColumnDefs()"
      [datasource]="datasource()"
      [getRowId]="getRowId()"
      [rowData]="rowData()"
      [rowModelType]="rowModelType()"
      [rowSelection]="rowSelection()"
      [theme]="theme"
      (gridReady)="onGridReady($event)"
      (selectionChanged)="onSelectionChanged()"
    />
  `,
  styles: [
    `
      .eamx-data-grid {
        height: 100%;

        // Inerhit background color from parent element.
        // This is important for tables in e.g. dialogs which may have a different
        // background color compared to the global page background
        .ag-root-wrapper,
        .ag-header,
        .ag-row-even:not(.ag-row-hover):not(.ag-row-selected) {
          background-color: inherit;
        }
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex flex-column eamx-data-grid' },
})
export class DataGridComponent<T> {
  readonly rowModelType = input<RowModelType>('clientSide');
  readonly columnDefs = input<ColDef[] | null | undefined>();
  readonly rowData = input<T[] | undefined>();
  readonly datasource = input<IDatasource | undefined>();
  readonly rowSelection = input<RowSelectionOptions | undefined>();
  readonly getRowId = input<GetRowIdFunc | undefined>();

  readonly gridReady = output<GridReadyEvent>();
  readonly selectionChanged = output<T[]>();

  protected readonly translatedColumnDefs = computed(() => {
    const columnDefs = this.columnDefs() ?? [];
    return columnDefs.map(col => ({
      ...col,
      headerName: col.headerName ? translate(col.headerName) : col.headerName,
    }));
  });

  protected theme = themeMaterial;
  private gridApi?: GridApi = undefined;

  onGridReady($event: GridReadyEvent) {
    this.gridApi = $event.api;
    this.gridReady.emit($event);
  }

  onSelectionChanged() {
    if (this.gridApi) {
      const selectedRows = this.gridApi.getSelectedRows();
      this.selectionChanged.emit(selectedRows);
    }
  }
}
