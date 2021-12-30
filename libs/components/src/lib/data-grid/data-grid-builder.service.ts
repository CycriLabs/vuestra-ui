import { Injectable } from '@angular/core';
import { ColDef, ValueFormatterParams } from './interfaces';

@Injectable()
export class DataGridBuilderService<T> {
  model(...colDefs: ColDef[]): ColDef[] {
    return colDefs.map(colDef =>
      colDef.colId ? colDef : { ...colDef, colId: colDef.field }
    );
  }

  simple<K extends keyof T & string>(field: K, headerName: string): ColDef {
    return {
      field,
      headerName,
      sortable: true,
      resizable: true,
      filter: 'agTextColumnFilter',
      filterParams: {
        newRowsAction: 'keep',
      },
      colId: field,
    };
  }

  numeric<K extends keyof T & string>(field: K, headerName: string): ColDef {
    return {
      ...this.simple(field, headerName),
      type: 'numericColumn',
      filter: 'agNumberColumnFilter',
      valueFormatter: params => this._formatNumber(params),
    };
  }

  private _formatNumber(params: ValueFormatterParams) {
    if (params.value === undefined || params.value === null) {
      return '';
    }
    const numb = Number(params.value);

    if (isNaN(numb)) {
      return '';
    }
    return Number(numb.toFixed(2)).toString();
  }
}
