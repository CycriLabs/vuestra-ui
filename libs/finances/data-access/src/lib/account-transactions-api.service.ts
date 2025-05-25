import { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  AccountsApi,
  ApplyDraftTransactionDto,
  CreateTransactionDto,
  DataPointDto,
  DiscardDraftTransactionDto,
  TransactionDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountTransactionsApiService {
  readonly #http = inject(HttpClientService);
  private readonly api = inject(AccountsApi);

  create(
    accountId: string,
    payload: ProcessRequestDto<CreateTransactionDto>
  ): Observable<TransactionDto> {
    return this.#http
      .post<
        ProcessResponseDto<TransactionDto>
      >(this.api.commands.transactions(accountId), payload)
      .pipe(map(response => response.data));
  }

  read(
    accountId: string,
    params: HttpParams,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<TransactionDto>> {
    return this.#http.get<CollectionDto<TransactionDto>>(
      this.api.queries.transactions(accountId),
      {
        params,
        collectionParams,
      }
    );
  }

  discardDraftTransaction(
    accountId: string,
    payload: ProcessRequestDto<DiscardDraftTransactionDto>
  ): Observable<TransactionDto> {
    return this.#http
      .post<
        ProcessResponseDto<TransactionDto>
      >(this.api.commands.discardDraftTransaction(accountId), payload)
      .pipe(map(response => response.data));
  }

  applyDraftTransaction(
    accountId: string,
    payload: ProcessRequestDto<ApplyDraftTransactionDto>
  ): Observable<TransactionDto> {
    return this.#http
      .post<
        ProcessResponseDto<TransactionDto>
      >(this.api.commands.applyDraftTransaction(accountId), payload)
      .pipe(map(response => response.data));
  }

  createReceipt(
    accountId: string,
    payload: FormData
  ): Observable<TransactionDto> {
    return this.#http
      .post<
        ProcessResponseDto<TransactionDto>
      >(this.api.commands.receiptTransactions(accountId), payload)
      .pipe(map(response => response.data));
  }

  readData(
    accountId: string,
    params: HttpParams
  ): Observable<CollectionDto<DataPointDto>> {
    return this.#http.get<CollectionDto<DataPointDto>>(
      this.api.queries.transactionsData(accountId),
      {
        params,
      }
    );
  }
}
