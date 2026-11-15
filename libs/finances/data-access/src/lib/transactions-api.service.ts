import { inject, Service } from '@angular/core';
import { CollectionDto, CollectionRequestDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  TransactionDto,
  TransactionQueryParams,
  TransactionsApi,
  TransactionTotalsDto,
} from '@vuestra/finances/api';
import { Observable } from 'rxjs';

export const TRANSACTIONS_KEYS = {
  all: () => ['transactions'],
  /** A page of the filtered transactions. */
  criteria: (params: TransactionQueryParams) => [
    ...TRANSACTIONS_KEYS.all(),
    params,
  ],
  /** Totals of the filtered transactions; independent of the page. */
  totals: (
    params: Omit<TransactionQueryParams, keyof CollectionRequestDto>
  ) => [...TRANSACTIONS_KEYS.all(), 'totals', params],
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

  readTotals(
    filterParams: Omit<TransactionQueryParams, keyof CollectionRequestDto> = {}
  ): Observable<TransactionTotalsDto> {
    return this.rb.get<TransactionTotalsDto>(
      TransactionsApi.QUERY_TRANSACTION_TOTALS,
      {
        query: { ...filterParams },
      }
    );
  }
}
