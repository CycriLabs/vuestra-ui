import { HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import { PersonDto } from '@eam-js/persons/api';
import {
  CreateProjectPayloadDto,
  ProjectDto,
  ProjectRequestParamDto,
  ProjectsApi,
  UpdateProjectDto,
} from '@eam-js/projects/api';
import { Observable } from 'rxjs';

export const PROJECTS_KEYS = {
  all: () => ['projects'] as const,
  criteria: (criteria: ProjectRequestParamDto) =>
    [...PROJECTS_KEYS.all(), 'criteria', criteria] as const,
  project: (slug: string) => [...PROJECTS_KEYS.all(), 'project', slug] as const,
  projectTeam: (slug: string) =>
    [...PROJECTS_KEYS.project(slug), 'team'] as const,
};

@Injectable({ providedIn: 'root' })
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

  getProjectAssignees(
    slug: string,
    options?: {
      collectionParams?: CollectionRequestDto;
    }
  ): Observable<CollectionDto<PersonDto>> {
    return this.rb.get<CollectionDto<PersonDto>>(ProjectsApi.QUERY_ASSIGNEES, {
      path: { slug },
      query: options?.collectionParams,
    });
  }
}
