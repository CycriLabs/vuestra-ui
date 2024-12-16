import {
  ChangeDetectionStrategy,
  Component,
  Input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import {
  ColDef,
  GetRowIdFunc,
  GridApi,
  GridReadyEvent,
  IDatasource,
  type RowModelType,
  RowSelectionOptions,
  themeBalham,
} from './interfaces';

@Component({
  selector: 'eamx-data-grid',
  templateUrl: 'data-grid.component.html',
  styleUrls: ['data-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'd-flex flex-column eamx-data-grid' },
  standalone: false,
})
export class DataGridComponent {
  @Input() rowModelType: RowModelType = 'clientSide';
  @Input() columnDefs: ColDef[] | null | undefined = undefined;
  @Input() rowData: any[] | undefined = undefined;
  @Input() datasource: IDatasource | undefined = undefined;
  @Input() rowSelection: RowSelectionOptions | undefined = undefined;
  @Input() getRowId: GetRowIdFunc | undefined = undefined;

  theme = themeBalham;
  gridReady = output<GridReadyEvent>();
  selectionChanged = output<any[]>();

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
