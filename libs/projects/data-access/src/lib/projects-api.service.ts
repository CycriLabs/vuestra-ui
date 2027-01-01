import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  AccessDto,
  TransferOwnershipDto,
  UpdateAccessDto,
} from '@vuestra/access/api';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import { PersonSummaryDto } from '@vuestra/persons/api';
import {
  CreateProjectPayloadDto,
  ProjectDto,
  ProjectRequestParamDto,
  ProjectsApi,
  UpdateProjectDto,
} from '@vuestra/projects/api';
import { Observable } from 'rxjs';

export const PROJECTS_KEYS = {
  all: () => ['projects'] as const,
  criteria: (criteria: ProjectRequestParamDto) =>
    [...PROJECTS_KEYS.all(), 'criteria', criteria] as const,
  project: (slug: string) => [...PROJECTS_KEYS.all(), 'project', slug] as const,
  projectTeam: (slug: string) =>
    [...PROJECTS_KEYS.project(slug), 'team'] as const,
  access: (slug: string) => [...PROJECTS_KEYS.project(slug), 'access'] as const,
};

@Service()
export class ProjectsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    payload: ProcessRequestDto<CreateProjectPayloadDto>
  ): Observable<ProcessResponseDto<void>> {
    return this.rb.post<
      ProcessResponseDto<void>,
      ProcessRequestDto<CreateProjectPayloadDto>
    >(ProjectsApi.CMD_CREATE, {
      value: payload,
    });
  }

  read(params: ProjectRequestParamDto): Observable<CollectionDto<ProjectDto>> {
    return this.rb.get<CollectionDto<ProjectDto>>(ProjectsApi.QUERY_PROJECTS, {
      query: params,
    });
  }

  readOne(
    slug: string,
    options?: {
      context?: HttpContext;
      collectionParams?: CollectionRequestDto;
    }
  ): Observable<ProjectDto> {
    return this.rb.get<ProjectDto>(ProjectsApi.QUERY_PROJECT, {
      path: { slug },
      query: options?.collectionParams,
      context: options?.context,
    });
  }

  update(
    slug: string,
    payload: ProcessRequestDto<UpdateProjectDto>
  ): Observable<ProcessResponseDto<string>> {
    return this.rb.post<
      ProcessResponseDto<string>,
      ProcessRequestDto<UpdateProjectDto>
    >(
      ProjectsApi.CMD_UPDATE,
      { value: payload },
      {
        path: { slug },
      }
    );
  }

  delete(slug: string): Observable<ProcessResponseDto<string>> {
    return this.rb.delete<ProcessResponseDto<string>>(ProjectsApi.CMD_DELETE, {
      path: { slug },
    });
  }

  /** Owner, visibility and entries; needs the permission `MANAGE`. */
  readAccess(slug: string): Observable<AccessDto> {
    return this.rb.get<AccessDto>(ProjectsApi.QUERY_ACCESS, { path: { slug } });
  }

  /** Replaces visibility and entries; needs the permission `MANAGE`. */
  updateAccess(slug: string, access: UpdateAccessDto): Observable<AccessDto> {
    return this.rb.put<AccessDto, UpdateAccessDto>(
      ProjectsApi.CMD_ACCESS,
      { value: access },
      { path: { slug } }
    );
  }

  /**
   * Makes a person or organization the owner. A person as the previous owner
   * gets a `MANAGE` entry; an organization gets none, but the current person
   * does, unless they become the owner. Needs the permission `MANAGE`.
   */
  transferOwnership(
    slug: string,
    owner: TransferOwnershipDto
  ): Observable<AccessDto> {
    return this.rb.put<AccessDto, TransferOwnershipDto>(
      ProjectsApi.CMD_ACCESS_OWNER,
      { value: owner },
      { path: { slug } }
    );
  }

  getProjectAssignees(
    slug: string,
    options?: {
      collectionParams?: CollectionRequestDto;
    }
  ): Observable<CollectionDto<PersonSummaryDto>> {
    return this.rb.get<CollectionDto<PersonSummaryDto>>(
      ProjectsApi.QUERY_ASSIGNEES,
      {
        path: { slug },
        query: options?.collectionParams,
      }
    );
  }
}
