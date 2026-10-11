import { inject, Service } from '@angular/core';
import { CollectionDto } from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  TransactionDto,
  TransactionQueryParams,
  TransactionsApi,
} from '@eam-js/finances/api';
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
  /** The latest transactions, regardless of their date. */
  recent: (top: number) => [...TRANSACTIONS_KEYS.all(), 'recent', top],
};

@Service()
export class TransactionsApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    collectionParams: TransactionQueryParams = {}
  ): Observable<CollectionDto<TransactionDto>> {
    return this.rb.get<CollectionDto<TransactionDto>>(
      TransactionsApi.QUERY_TRANSACTIONS,
      {
        query: { ...collectionParams },
      }
    );
  }
}
