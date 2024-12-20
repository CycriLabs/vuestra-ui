import { Injectable } from '@angular/core';
import { HttpClientService } from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  AccountsApi,
  CreateTransactionDto,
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
}
