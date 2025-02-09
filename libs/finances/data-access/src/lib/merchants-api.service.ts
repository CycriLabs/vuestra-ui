import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateMerchantDto,
  MerchantDto,
  MerchantsApi,
  UpdateMerchantDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MerchantsApiService {
  #http = inject(HttpClientService);

  create(
    payload: ProcessRequestDto<CreateMerchantDto>
  ): Observable<MerchantDto> {
    return this.#http
      .post<
        ProcessResponseDto<MerchantDto>
      >(MerchantsApi.command.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<MerchantDto>> {
    return this.#http.get<CollectionDto<MerchantDto>>(
      MerchantsApi.query.base(),
      {
        collectionParams,
      }
    );
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateMerchantDto>
  ): Observable<void> {
    return this.#http.patch<void>(MerchantsApi.command.merchant(id), payload);
  }
}
