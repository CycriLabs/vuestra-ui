import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import { CreatePersonDto, PersonDto, PersonsApi } from '@eam-js/persons/api';
import { Observable } from 'rxjs';

export const PERSONS_KEYS = {
  all: () => ['persons'] as const,
  person: (id: string) => [...PERSONS_KEYS.all(), id] as const,
  criteriaBase: () => [...PERSONS_KEYS.all(), 'criteria'] as const,
  criteria: (params?: CollectionRequestDto) =>
    [...PERSONS_KEYS.criteriaBase(), params] as const,
};

@Injectable({ providedIn: 'root' })
export class PersonsClient {
  private readonly http = inject(HttpClient);
  private readonly api = inject(PersonsApi);

  create(
    payload: ProcessRequestDto<CreatePersonDto>
  ): Observable<ProcessResponseDto<PersonDto>> {
    return this.http.post<ProcessResponseDto<PersonDto>>(
      this.api.commands.person(),
      payload
    );
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<PersonDto>> {
    return this.http.get<CollectionDto<PersonDto>>(
      this.api.queries.persons(),
      createOptions({
        collectionParams,
      })
    );
  }

  readOne(
    id: string,
    options?: {
      context?: HttpContext;
    }
  ): Observable<PersonDto> {
    return this.http.get<PersonDto>(this.api.queries.person(id), options);
  }
}
