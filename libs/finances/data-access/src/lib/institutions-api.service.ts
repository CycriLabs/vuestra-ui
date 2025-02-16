import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateInstitutionDto,
  InstitutionDto,
  InstitutionsApi,
  UpdateInstitutionDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class InstitutionsApiService {
  #http = inject(HttpClientService);

  create(
    payload: ProcessRequestDto<CreateInstitutionDto>
  ): Observable<InstitutionDto> {
    return this.#http
      .post<
        ProcessResponseDto<InstitutionDto>
      >(InstitutionsApi.command.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<InstitutionDto>> {
    return this.#http.get<CollectionDto<InstitutionDto>>(
      InstitutionsApi.query.base(),
      {
        collectionParams,
      }
    );
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateInstitutionDto>
  ): Observable<void> {
    return this.#http.patch<void>(
      InstitutionsApi.command.institution(id),
      payload
    );
  }
}
