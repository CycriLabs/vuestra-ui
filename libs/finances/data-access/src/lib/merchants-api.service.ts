import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateMerchantDto,
  MerchantDto,
  MerchantsApi,
  UpdateMerchantDto,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const MERCHANTS_KEYS = {
  all: () => ['merchants'] as const,
};

@Service()
export class MerchantsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    payload: ProcessRequestDto<CreateMerchantDto>
  ): Observable<MerchantDto> {
    return this.rb
      .post<
        ProcessResponseDto<MerchantDto>,
        ProcessRequestDto<CreateMerchantDto>
      >(MerchantsApi.COMMAND_MERCHANTS, { value: payload })
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<MerchantDto>> {
    return this.rb.get<CollectionDto<MerchantDto>>(
      MerchantsApi.QUERY_MERCHANTS,
      {
        query: collectionParams,
      }
    );
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateMerchantDto>
  ): Observable<void> {
    return this.rb.patch<void, ProcessRequestDto<UpdateMerchantDto>>(
      MerchantsApi.COMMAND_MERCHANT,
      { value: payload },
      { path: { id } }
    );
  }
}
