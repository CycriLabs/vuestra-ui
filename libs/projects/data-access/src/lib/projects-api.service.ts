import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  EntityRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateProjectPayloadDto,
  ProjectDto,
  ProjectsApi,
} from '@eam-js/projects/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProjectsApiService {
  readonly http = inject(HttpClientService);
  private readonly api = inject(ProjectsApi);

  create(
    payload: ProcessRequestDto<CreateProjectPayloadDto>
  ): Observable<ProjectDto> {
    return this.http
      .post<ProcessResponseDto<ProjectDto>>(this.api.commands.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<ProjectDto>> {
    return this.http.get<CollectionDto<ProjectDto>>(this.api.queries.base(), {
      collectionParams,
    });
  }

  readOne(
    slug: string,
    collectionParams?: EntityRequestDto
  ): Observable<ProjectDto> {
    return this.http.get<ProjectDto>(this.api.queries.project(slug), {
      collectionParams,
    });
  }

  delete(slug: string): Observable<ProcessResponseDto<string>> {
    return this.http.delete<ProcessResponseDto<string>>(
      this.api.commands.project(slug)
    );
  }
}
