import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  AccountsApi,
  CreateTransactionDto,
  DataPointDto,
  TransactionDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AccountTransactionsApiService {
  constructor(private readonly http: HttpClientService) {}

  create(
    accountId: string,
    payload: ProcessRequestDto<CreateTransactionDto>
  ): Observable<TransactionDto> {
    return this.http
      .post<
        ProcessResponseDto<TransactionDto>
      >(AccountsApi.command.transactions(accountId), payload)
      .pipe(map(response => response.data));
  }

  read(
    accountId: string,
    params: HttpParams,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<TransactionDto>> {
    return this.http.get<CollectionDto<TransactionDto>>(
      AccountsApi.query.transactions(accountId),
      {
        params,
        collectionParams,
      }
    );
  }

  createReceipt(
    accountId: string,
    payload: FormData
  ): Observable<TransactionDto> {
    return this.http
      .post<
        ProcessResponseDto<TransactionDto>
      >(AccountsApi.command.receiptTransactions(accountId), payload)
      .pipe(map(response => response.data));
  }

  readData(
    accountId: string,
    params: HttpParams
  ): Observable<CollectionDto<DataPointDto>> {
    return this.http.get<CollectionDto<DataPointDto>>(
      AccountsApi.query.transactionsData(accountId),
      {
        params,
      }
    );
  }
}
