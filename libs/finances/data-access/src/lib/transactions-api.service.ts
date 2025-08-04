import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { TransactionDto, TransactionsApi } from '@eam-js/finances/api';
import { Observable } from 'rxjs';

export const TRANSACTIONS_KEYS = {
  all: () => ['transactions'],
  criteria: (
    startDate: Date,
    endDate: Date,
    descriptionFilter: string,
    categoryFilter: string[],
    pageSize: number,
    pageIndex: number
  ) => [
    ...TRANSACTIONS_KEYS.all(),
    startDate,
    endDate,
    descriptionFilter,
    categoryFilter,
    pageSize,
    pageIndex,
  ],
};

@Injectable({ providedIn: 'root' })
export class TransactionsApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(TransactionsApi);

  read(
    params: HttpParams,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<TransactionDto>> {
    return this.http.get<CollectionDto<TransactionDto>>(
      this.api.queries.base(),
      createOptions({
        params,
        collectionParams,
      })
    );
  }
}
