import { Injectable } from '@angular/core';
import { HttpClientService } from '@eam-js/core/http';
import { Observable } from 'rxjs';
import {
  AccountsApi,
  CreateTransactionDto,
  TransactionDto,
} from '@eam-js/finances/api';

@Injectable({ providedIn: 'root' })
export class AccountTransactionsApiService {
  constructor(private readonly http: HttpClientService) {}

  create(
    accountId: string,
    payload: CreateTransactionDto
  ): Observable<TransactionDto> {
    return this.http.post<TransactionDto>(
      AccountsApi.command.transactions(accountId),
      payload
    );
  }
}
