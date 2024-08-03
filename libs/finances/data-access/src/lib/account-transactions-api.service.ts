import { Injectable } from '@angular/core';
import { HttpClientService } from '@eam-js/core/http';
import { Observable } from 'rxjs';
import {
  AccountTransactionsApi,
  CreateTransactionDto,
  TransactionDto,
} from '@eam-js/finances/api';

@Injectable({ providedIn: 'root' })
export class AccountTransactionsApiService implements AccountTransactionsApi {
  constructor(private readonly http: HttpClientService) {}

  create(
    accountId: string,
    payload: CreateTransactionDto
  ): Observable<TransactionDto> {
    return this.http.post<TransactionDto>(
      AccountTransactionsApi.transactions(accountId),
      payload
    );
  }
}
