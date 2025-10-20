import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  createOptions,
  EntityRequestDto,
  toHttpParams,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateProjectPayloadDto,
  ProjectDto,
  ProjectRequestParamDto,
  ProjectsApi,
} from '@eam-js/projects/api';
import { Observable } from 'rxjs';

export const PROJECTS_KEYS = {
  all: () => ['projects'] as const,
  criteria: (criteria: ProjectRequestParamDto) =>
    [...PROJECTS_KEYS.all(), 'criteria', criteria] as const,
  project: (slug: string) => [...PROJECTS_KEYS.all(), 'project', slug] as const,
};

@Injectable({ providedIn: 'root' })
export class ProjectsApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ProjectsApi);

  create(
    payload: ProcessRequestDto<CreateProjectPayloadDto>
  ): Observable<ProcessResponseDto<void>> {
    return this.http.post<ProcessResponseDto<void>>(
      this.api.commands.base(),
      payload
    );
  }

  read(params: ProjectRequestParamDto): Observable<CollectionDto<ProjectDto>> {
    return this.http.get<CollectionDto<ProjectDto>>(this.api.queries.base(), {
      params: toHttpParams(params),
    });
  }

  readOne(
    slug: string,
    options?: {
      context?: HttpContext;
      collectionParams?: EntityRequestDto;
    }
  ): Observable<ProjectDto> {
    return this.http.get<ProjectDto>(
      this.api.queries.project(slug),
      createOptions({
        ...options,
      })
    );
  }

  delete(slug: string): Observable<ProcessResponseDto<string>> {
    return this.http.delete<ProcessResponseDto<string>>(
      this.api.commands.project(slug)
    );
  }
}
