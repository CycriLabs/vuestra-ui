import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateInstitutionDto,
  InstitutionDto,
  InstitutionsApi,
  UpdateInstitutionDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

export const INSTITUTIONS_KEYS = {
  all: () => ['institutions'] as const,
};

@Injectable({ providedIn: 'root' })
export class InstitutionsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    payload: ProcessRequestDto<CreateInstitutionDto>
  ): Observable<InstitutionDto> {
    return this.rb
      .post<
        ProcessResponseDto<InstitutionDto>,
        ProcessRequestDto<CreateInstitutionDto>
      >(InstitutionsApi.COMMAND_INSTITUTIONS, { value: payload })
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<InstitutionDto>> {
    return this.rb.get<CollectionDto<InstitutionDto>>(
      InstitutionsApi.QUERY_INSTITUTIONS,
      { query: collectionParams }
    );
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateInstitutionDto>
  ): Observable<void> {
    return this.rb.patch<void, ProcessRequestDto<UpdateInstitutionDto>>(
      InstitutionsApi.COMMAND_INSTITUTION,
      { value: payload },
      { path: { id } }
    );
  }
}
