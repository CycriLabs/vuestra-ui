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
  private readonly api = inject(MerchantsApi);

  create(
    payload: ProcessRequestDto<CreateMerchantDto>
  ): Observable<MerchantDto> {
    return this.#http
      .post<ProcessResponseDto<MerchantDto>>(this.api.commands.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<MerchantDto>> {
    return this.#http.get<CollectionDto<MerchantDto>>(this.api.queries.base(), {
      collectionParams,
    });
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateMerchantDto>
  ): Observable<void> {
    return this.#http.patch<void>(this.api.commands.merchant(id), payload);
  }
}
