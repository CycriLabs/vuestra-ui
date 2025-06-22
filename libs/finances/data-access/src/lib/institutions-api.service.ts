import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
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
  private readonly http = inject(HttpClient);
  private readonly api = inject(InstitutionsApi);

  create(
    payload: ProcessRequestDto<CreateInstitutionDto>
  ): Observable<InstitutionDto> {
    return this.http
      .post<
        ProcessResponseDto<InstitutionDto>
      >(this.api.commands.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<InstitutionDto>> {
    return this.http.get<CollectionDto<InstitutionDto>>(
      this.api.queries.base(),
      createOptions({
        collectionParams,
      })
    );
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateInstitutionDto>
  ): Observable<void> {
    return this.http.patch<void>(this.api.commands.institution(id), payload);
  }
}
