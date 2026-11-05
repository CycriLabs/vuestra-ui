import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateOrganizationDto,
  OrganizationDto,
  OrganizationsApi,
  PersonStatus,
  UpdateOrganizationDto,
} from '@vuestra/persons/api';
import { map, Observable } from 'rxjs';

export const ORGANIZATIONS_KEYS = {
  all: () => ['organizations'] as const,
  list: (status?: PersonStatus) =>
    [...ORGANIZATIONS_KEYS.all(), 'list', status ?? 'ALL'] as const,
  organization: (id: string) =>
    [...ORGANIZATIONS_KEYS.all(), 'organization', id] as const,
};

/**
 * Organizations of the current person. Organizations the person is not employed by answer 404,
 * missing roles 403 and violated rules (e.g. changing an archived organization) 400.
 */
@Service()
export class OrganizationsApiService {
  private readonly rb = inject(RequestBuilder);

  list(status?: PersonStatus): Observable<CollectionDto<OrganizationDto>> {
    return this.rb.get<CollectionDto<OrganizationDto>>(
      OrganizationsApi.QUERY_ORGANIZATIONS,
      { query: status ? { status } : undefined }
    );
  }

  read(
    id: string,
    options?: { context?: HttpContext }
  ): Observable<OrganizationDto> {
    return this.rb.get<OrganizationDto>(OrganizationsApi.QUERY_ORGANIZATION, {
      path: { id },
      context: options?.context,
    });
  }

  create(
    payload: ProcessRequestDto<CreateOrganizationDto>
  ): Observable<OrganizationDto> {
    return this.rb
      .post<
        ProcessResponseDto<OrganizationDto>,
        ProcessRequestDto<CreateOrganizationDto>
      >(OrganizationsApi.COMMAND_ORGANIZATIONS, { value: payload })
      .pipe(map(response => response.data));
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateOrganizationDto>
  ): Observable<OrganizationDto> {
    return this.rb
      .put<
        ProcessResponseDto<OrganizationDto>,
        ProcessRequestDto<UpdateOrganizationDto>
      >(OrganizationsApi.COMMAND_ORGANIZATION, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }

  archive(id: string): Observable<OrganizationDto> {
    return this.rb
      .post<
        ProcessResponseDto<OrganizationDto>,
        void
      >(OrganizationsApi.COMMAND_ARCHIVE_ORGANIZATION, { value: undefined }, { path: { id } })
      .pipe(map(response => response.data));
  }

  restore(id: string): Observable<OrganizationDto> {
    return this.rb
      .post<
        ProcessResponseDto<OrganizationDto>,
        void
      >(OrganizationsApi.COMMAND_RESTORE_ORGANIZATION, { value: undefined }, { path: { id } })
      .pipe(map(response => response.data));
  }
}
