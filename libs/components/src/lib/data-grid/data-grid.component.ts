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
  AgGridAngular,
  AllCommunityModule,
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
  imports: [AgGridAngular],
  template: `
    <ag-grid-angular
      class="ag-theme-material h-full"
      [columnDefs]="translatedColumnDefs()"
      [datasource]="datasource()"
      [getRowId]="getRowId()"
      [modules]="modules"
      [rowData]="rowData()"
      [rowModelType]="rowModelType()"
      [rowSelection]="rowSelection()"
      [theme]="theme"
      (gridReady)="onGridReady($event)"
      (selectionChanged)="onSelectionChanged()"
    />
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col h-full' },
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

  protected readonly modules = [AllCommunityModule];

  protected readonly translatedColumnDefs = computed(() => {
    const columnDefs = this.columnDefs() ?? [];
    return columnDefs.map(col => ({
      ...col,
      headerName: col.headerName ? translate(col.headerName) : col.headerName,
    }));
  });

  protected theme = themeMaterial
    .withParams({ browserColorScheme: 'light' }, 'light')
    .withParams({ browserColorScheme: 'dark' }, 'dark');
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
