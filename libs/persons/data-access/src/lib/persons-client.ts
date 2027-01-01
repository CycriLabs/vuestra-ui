import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreatePersonDto,
  PersonDto,
  PersonsApi,
  PersonsRequestParamDto,
  PersonSummaryDto,
} from '@vuestra/persons/api';
import { Observable } from 'rxjs';

export const PERSONS_KEYS = {
  all: () => ['persons'] as const,
  person: (id: string) => [...PERSONS_KEYS.all(), id] as const,
  criteriaBase: () => [...PERSONS_KEYS.all(), 'criteria'] as const,
  criteria: (params?: PersonsRequestParamDto) =>
    [...PERSONS_KEYS.criteriaBase(), params] as const,
};

@Service()
export class PersonsClient {
  private readonly rb = inject(RequestBuilder);

  create(
    payload: ProcessRequestDto<CreatePersonDto>
  ): Observable<ProcessResponseDto<PersonDto>> {
    return this.rb.post<
      ProcessResponseDto<PersonDto>,
      ProcessRequestDto<CreatePersonDto>
    >(PersonsApi.COMMAND_PERSONS, { value: payload });
  }

  read(
    params: PersonsRequestParamDto
  ): Observable<CollectionDto<PersonSummaryDto>> {
    return this.rb.get<CollectionDto<PersonSummaryDto>>(
      PersonsApi.QUERY_PERSONS,
      {
        query: params,
      }
    );
  }

  readOne(
    id: string,
    options?: {
      context?: HttpContext;
    }
  ): Observable<PersonSummaryDto> {
    return this.rb.get<PersonSummaryDto>(PersonsApi.QUERY_PERSON, {
      path: { id },
      context: options?.context,
    });
  }
}
