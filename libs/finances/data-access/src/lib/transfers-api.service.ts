import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  ConfirmTransferDto,
  CreateTransferDto,
  LinkTransferDto,
  MatchTransfersDto,
  TransferDto,
  TransferQueryParams,
  TransfersApi,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const TRANSFERS_KEYS = {
  all: () => ['transfers'] as const,
  criteria: (params: TransferQueryParams) =>
    [...TRANSFERS_KEYS.all(), params] as const,
};

@Service()
export class TransfersApiService {
  private readonly rb = inject(RequestBuilder);

  read(params?: TransferQueryParams): Observable<CollectionDto<TransferDto>> {
    return this.rb.get<CollectionDto<TransferDto>>(
      TransfersApi.QUERY_TRANSFERS,
      { query: params }
    );
  }

  readOne(id: string): Observable<TransferDto> {
    return this.rb.get<TransferDto>(TransfersApi.QUERY_TRANSFER, {
      path: { id },
    });
  }

  /** Creates both legs of the transfer and links them. */
  create(
    payload: ProcessRequestDto<CreateTransferDto>
  ): Observable<TransferDto> {
    return this.rb
      .post<
        ProcessResponseDto<TransferDto>,
        ProcessRequestDto<CreateTransferDto>
      >(TransfersApi.COMMAND_TRANSFERS, { value: payload })
      .pipe(map(response => response.data));
  }

  /** Links two existing transactions as a transfer. */
  link(payload: ProcessRequestDto<LinkTransferDto>): Observable<TransferDto> {
    return this.rb
      .post<
        ProcessResponseDto<TransferDto>,
        ProcessRequestDto<LinkTransferDto>
      >(TransfersApi.COMMAND_LINK_TRANSFER, { value: payload })
      .pipe(map(response => response.data));
  }

  /** Suggests PENDING transfers for unlinked transactions. */
  match(
    payload: ProcessRequestDto<MatchTransfersDto>
  ): Observable<TransferDto[]> {
    return this.rb
      .post<
        ProcessResponseDto<CollectionDto<TransferDto>>,
        ProcessRequestDto<MatchTransfersDto>
      >(TransfersApi.COMMAND_MATCH_TRANSFERS, { value: payload })
      .pipe(map(response => response.data.data));
  }

  confirm(
    id: string,
    payload: ProcessRequestDto<ConfirmTransferDto>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<ConfirmTransferDto>>(
      TransfersApi.COMMAND_CONFIRM_TRANSFER,
      { value: payload },
      { path: { id } }
    );
  }

  /** Rejected pairs are remembered and never suggested again. */
  reject(id: string, payload: ProcessRequestDto<unknown>): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<unknown>>(
      TransfersApi.COMMAND_REJECT_TRANSFER,
      { value: payload },
      { path: { id } }
    );
  }
}
