export { AgGridAngular, AgGridModule } from 'ag-grid-angular';
export type {
  ICellEditorAngularComp,
  ICellRendererAngularComp,
  IFilterAngularComp,
  INoRowsOverlayAngularComp,
} from 'ag-grid-angular';
export {
  AllCommunityModule,
  colorSchemeDark,
  themeQuartz as theme,
} from 'ag-grid-community';
export type {
  ColDef,
  GetRowIdFunc,
  GetRowIdParams,
  GridApi,
  GridReadyEvent,
  ICellRendererParams,
  IDatasource,
  IGetRowsParams,
  RowSelectionOptions,
  ValueFormatterParams,
} from 'ag-grid-community';

export type RowModelType = 'clientSide' | 'infinite';
