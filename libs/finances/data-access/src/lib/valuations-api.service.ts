import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateValuationDto,
  ReconcileAccountDto,
  ReconciliationDto,
  ReconciliationParams,
  UpdateValuationDto,
  ValuationDto,
  ValuationsApi,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const VALUATIONS_KEYS = {
  all: () => ['valuations'] as const,
  account: (accountId: string) =>
    [...VALUATIONS_KEYS.all(), accountId] as const,
  reconciliation: (accountId: string, params: ReconciliationParams) =>
    [...VALUATIONS_KEYS.account(accountId), 'reconciliation', params] as const,
};

@Service()
export class ValuationsApiService {
  private readonly rb = inject(RequestBuilder);

  read(accountId: string): Observable<CollectionDto<ValuationDto>> {
    return this.rb.get<CollectionDto<ValuationDto>>(
      ValuationsApi.QUERY_ACCOUNT_VALUATIONS,
      { path: { accountId } }
    );
  }

  previewReconciliation(
    accountId: string,
    params: ReconciliationParams
  ): Observable<ReconciliationDto> {
    return this.rb.get<ReconciliationDto>(
      ValuationsApi.QUERY_ACCOUNT_RECONCILIATION,
      { path: { accountId }, query: params }
    );
  }

  create(
    accountId: string,
    payload: ProcessRequestDto<CreateValuationDto>
  ): Observable<ValuationDto> {
    return this.rb
      .post<
        ProcessResponseDto<ValuationDto>,
        ProcessRequestDto<CreateValuationDto>
      >(ValuationsApi.COMMAND_ACCOUNT_VALUATIONS, { value: payload }, { path: { accountId } })
      .pipe(map(response => response.data));
  }

  update(
    accountId: string,
    id: string,
    payload: ProcessRequestDto<UpdateValuationDto>
  ): Observable<void> {
    return this.rb.patch<void, ProcessRequestDto<UpdateValuationDto>>(
      ValuationsApi.COMMAND_ACCOUNT_VALUATION,
      { value: payload },
      { path: { accountId, id } }
    );
  }

  /** The OPENING_ANCHOR valuation cannot be deleted. */
  delete(
    accountId: string,
    id: string,
    payload: ProcessRequestDto<unknown>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<unknown>>(
      ValuationsApi.COMMAND_DELETE_ACCOUNT_VALUATION,
      { value: payload },
      { path: { accountId, id } }
    );
  }

  reconcile(
    accountId: string,
    payload: ProcessRequestDto<ReconcileAccountDto>
  ): Observable<ReconciliationDto> {
    return this.rb
      .post<
        ProcessResponseDto<ReconciliationDto>,
        ProcessRequestDto<ReconcileAccountDto>
      >(ValuationsApi.COMMAND_RECONCILE_ACCOUNT, { value: payload }, { path: { accountId } })
      .pipe(map(response => response.data));
  }
}
