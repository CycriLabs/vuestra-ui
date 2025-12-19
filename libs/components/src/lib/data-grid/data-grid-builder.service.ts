import { formatDate as ngFormatDate } from '@angular/common';
import { Injectable } from '@angular/core';
import { CollectionDto, CollectionRequestDto } from '@eam-js/core/http';
import { Observable } from 'rxjs';
import { LinkComponent } from './components/link.component';
import {
  ColDef,
  IDatasource,
  IGetRowsParams,
  ValueFormatterParams,
} from './interfaces';

function formatNumber(params: ValueFormatterParams) {
  if (params.value === undefined || params.value === null) {
    return '';
  }
  const numb = Number(params.value);

  if (isNaN(numb)) {
    return '';
  }
  return Number(numb.toFixed(2)).toString();
}

function formatDate(params: ValueFormatterParams): string {
  if (!params.value || params.data?.error) {
    return '';
  }

  return ngFormatDate(params.value, 'yyyy-MM-dd HH:mm:ss ZZZ', 'en-US');
}

@Injectable({ providedIn: 'root' })
export class DataGridBuilderService<T> {
  createDatasource(
    dataFetcher: (
      requestParams: CollectionRequestDto
    ) => Observable<CollectionDto<T>>
  ): IDatasource {
    return {
      getRows: (rowParams: IGetRowsParams) => {
        dataFetcher({
          $top: rowParams.endRow - rowParams.startRow,
          $skip: rowParams.startRow,
        }).subscribe({
          next: result =>
            rowParams.successCallback(result.data, result.meta.totalCount),
          error: () => rowParams.successCallback([], 0),
        });
      },
    };
  }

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
      valueFormatter: formatNumber,
    };
  }

  date<K extends keyof T & string>(field: K, headerName: string): ColDef {
    return {
      ...this.simple(field, headerName),
      filter: 'agDateColumnFilter',
      valueFormatter: formatDate,
    };
  }

  link<K extends keyof T & string>(
    field: K,
    headerName: string,
    linkCreator?: (row: T) => string,
    blank?: boolean
  ): ColDef {
    return {
      ...this.simple(field, headerName),
      cellRenderer: LinkComponent,
      cellRendererParams: {
        linkCreator,
        blank,
      },
    };
  }
}
