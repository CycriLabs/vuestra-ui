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
  private readonly api = inject(InstitutionsApi);

  create(
    payload: ProcessRequestDto<CreateInstitutionDto>
  ): Observable<InstitutionDto> {
    return this.#http
      .post<
        ProcessResponseDto<InstitutionDto>
      >(this.api.commands.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<InstitutionDto>> {
    return this.#http.get<CollectionDto<InstitutionDto>>(
      this.api.queries.base(),
      {
        collectionParams,
      }
    );
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateInstitutionDto>
  ): Observable<void> {
    return this.#http.patch<void>(this.api.commands.institution(id), payload);
  }
}
