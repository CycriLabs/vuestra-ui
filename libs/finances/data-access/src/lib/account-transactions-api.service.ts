import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  AccountsApi,
  ApplyDraftTransactionDto,
  CreateTransactionDto,
  DataFilterParams,
  DataPointDto,
  DiscardDraftTransactionDto,
  TransactionDto,
  TransactionReceiptDto,
  UpdateDraftTransactionDto,
  UpdateTransactionDto,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const ACCOUNT_TRANSACTIONS_KEYS = {
  all: () => ['accountTransactions'],
  criteria: (
    accountId: string,
    startDate: Date,
    endDate: Date,
    pageSize: number,
    pageIndex: number
  ) => [
    ...ACCOUNT_TRANSACTIONS_KEYS.all(),
    accountId,
    startDate,
    endDate,
    pageSize,
    pageIndex,
  ],
  receipts: (accountId: string, transactionId: string) => [
    ...ACCOUNT_TRANSACTIONS_KEYS.all(),
    'receipts',
    accountId,
    transactionId,
  ],
};

@Service()
export class AccountTransactionsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    accountId: string,
    payload: ProcessRequestDto<CreateTransactionDto>
  ): Observable<TransactionDto> {
    return this.rb
      .post<
        ProcessResponseDto<TransactionDto>,
        ProcessRequestDto<CreateTransactionDto>
      >(AccountsApi.COMMAND_ACCOUNT_TRANSACTIONS, { value: payload }, { path: { id: accountId } })
      .pipe(map(response => response.data));
  }

  read(
    accountId: string,
    params: DataFilterParams,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<TransactionDto>> {
    return this.rb.get<CollectionDto<TransactionDto>>(
      AccountsApi.QUERY_ACCOUNT_TRANSACTIONS,
      { path: { id: accountId }, query: { ...collectionParams, ...params } }
    );
  }

  update(
    accountId: string,
    transactionId: string,
    payload: ProcessRequestDto<UpdateTransactionDto>
  ): Observable<TransactionDto> {
    return this.rb
      .post<
        ProcessResponseDto<TransactionDto>,
        ProcessRequestDto<UpdateTransactionDto>
      >(AccountsApi.COMMAND_ACCOUNT_TRANSACTION, { value: payload }, { path: { id: accountId, transactionId } })
      .pipe(map(response => response.data));
  }

  discardDraftTransaction(
    accountId: string,
    payload: ProcessRequestDto<DiscardDraftTransactionDto>
  ): Observable<TransactionDto> {
    return this.rb
      .post<
        ProcessResponseDto<TransactionDto>,
        ProcessRequestDto<DiscardDraftTransactionDto>
      >(AccountsApi.COMMAND_ACCOUNT_DISCARD_DRAFT_TRANSACTION, { value: payload }, { path: { id: accountId } })
      .pipe(map(response => response.data));
  }

  applyDraftTransaction(
    accountId: string,
    payload: ProcessRequestDto<ApplyDraftTransactionDto>
  ): Observable<TransactionDto> {
    return this.rb
      .post<
        ProcessResponseDto<TransactionDto>,
        ProcessRequestDto<ApplyDraftTransactionDto>
      >(AccountsApi.COMMAND_ACCOUNT_APPLY_DRAFT_TRANSACTION, { value: payload }, { path: { id: accountId } })
      .pipe(map(response => response.data));
  }

  updateDraftTransaction(
    accountId: string,
    payload: ProcessRequestDto<UpdateDraftTransactionDto>
  ): Observable<TransactionDto> {
    return this.rb
      .post<
        ProcessResponseDto<TransactionDto>,
        ProcessRequestDto<UpdateDraftTransactionDto>
      >(AccountsApi.COMMAND_ACCOUNT_UPDATE_DRAFT_TRANSACTION, { value: payload }, { path: { id: accountId } })
      .pipe(map(response => response.data));
  }

  createReceipt(
    accountId: string,
    payload: FormData
  ): Observable<TransactionDto> {
    return this.rb
      .post<
        ProcessResponseDto<TransactionDto>,
        FormData
      >(AccountsApi.COMMAND_ACCOUNT_RECEIPT_TRANSACTIONS, { value: payload }, { path: { id: accountId } })
      .pipe(map(response => response.data));
  }

  attachReceipt(
    accountId: string,
    payload: FormData
  ): Observable<TransactionDto> {
    return this.rb
      .post<
        ProcessResponseDto<TransactionDto>,
        FormData
      >(AccountsApi.COMMAND_ACCOUNT_ATTACH_RECEIPT, { value: payload }, { path: { id: accountId } })
      .pipe(map(response => response.data));
  }

  readReceipts(
    accountId: string,
    transactionId: string
  ): Observable<CollectionDto<TransactionReceiptDto>> {
    return this.rb.get<CollectionDto<TransactionReceiptDto>>(
      AccountsApi.QUERY_ACCOUNT_TRANSACTION_RECEIPTS,
      { path: { id: accountId, transactionId } }
    );
  }

  downloadReceipt(
    accountId: string,
    transactionId: string,
    attachmentId: string
  ): Observable<Blob> {
    return this.rb.get<Blob>(
      AccountsApi.QUERY_ACCOUNT_TRANSACTION_RECEIPT_DOWNLOAD,
      {
        responseType: 'blob',
        path: { id: accountId, transactionId, attachmentId },
      }
    );
  }

  readData(
    accountId: string,
    params: DataFilterParams
  ): Observable<CollectionDto<DataPointDto>> {
    return this.rb.get<CollectionDto<DataPointDto>>(
      AccountsApi.QUERY_ACCOUNT_TRANSACTION_DATA,
      {
        path: { id: accountId },
        query: { ...params },
      }
    );
  }
}
