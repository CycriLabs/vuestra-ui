import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
  toHttpParams,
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
  private readonly http = inject(HttpClient);
  private readonly api = inject(ProjectsApi);

  create(
    payload: ProcessRequestDto<CreateProjectPayloadDto>
  ): Observable<ProcessResponseDto<void>> {
    return this.http.post<ProcessResponseDto<void>>(
      this.api.commands.projects(),
      payload
    );
  }

  read(params: ProjectRequestParamDto): Observable<CollectionDto<ProjectDto>> {
    return this.http.get<CollectionDto<ProjectDto>>(
      this.api.queries.projects(),
      {
        params: toHttpParams(params),
      }
    );
  }

  readOne(
    slug: string,
    options?: {
      context?: HttpContext;
      collectionParams?: CollectionRequestDto;
    }
  ): Observable<ProjectDto> {
    return this.http.get<ProjectDto>(
      this.api.queries.project(slug),
      createOptions({
        ...options,
      })
    );
  }

  update(
    slug: string,
    payload: ProcessRequestDto<UpdateProjectDto>
  ): Observable<ProcessResponseDto<string>> {
    return this.http.post<ProcessResponseDto<string>>(
      this.api.commands.project(slug),
      payload
    );
  }

  delete(slug: string): Observable<ProcessResponseDto<string>> {
    return this.http.delete<ProcessResponseDto<string>>(
      this.api.commands.project(slug)
    );
  }

  getProjectAssignees(
    slug: string,
    options?: {
      collectionParams?: CollectionRequestDto;
    }
  ): Observable<CollectionDto<PersonDto>> {
    return this.http.get<CollectionDto<PersonDto>>(
      this.api.queries.projectAssignees(slug),
      createOptions({
        ...options,
      })
    );
  }
}
