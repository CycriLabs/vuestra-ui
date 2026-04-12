import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateMerchantDto,
  MerchantDto,
  MerchantsApi,
  UpdateMerchantDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

export const MERCHANTS_KEYS = {
  all: () => ['merchants'] as const,
};

@Injectable({ providedIn: 'root' })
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
