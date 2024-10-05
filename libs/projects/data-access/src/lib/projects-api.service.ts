import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  EntityRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import {
  CreateProjectPayloadDto,
  ProjectDto,
  ProjectsApi,
} from '@eam-js/projects/api';
import { map, Observable } from 'rxjs';

interface ProcessRequestMetadataDTO {}

interface ProcessRequestDto<T> {
  data: T;
  metadata: ProcessRequestMetadataDTO;
}

interface ProcessResponseMetadataDTO {
  processId: string;
  processName: string;
  processStartTime: string;
}

interface ProcessResponseDto<T> {
  data: T;
  metadata: ProcessResponseMetadataDTO;
}

@Injectable({ providedIn: 'root' })
export class ProjectsApiService {
  constructor(private readonly http: HttpClientService) {}

  create(
    payload: ProcessRequestDto<CreateProjectPayloadDto>
  ): Observable<ProjectDto> {
    return this.http
      .post<
        ProcessResponseDto<ProjectDto>
      >(ProjectsApi.command().base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<ProjectDto>> {
    return this.http.get<CollectionDto<ProjectDto>>(
      ProjectsApi.query().base(),
      {
        collectionParams,
      }
    );
  }

  readOne(
    slug: string,
    collectionParams?: EntityRequestDto
  ): Observable<ProjectDto> {
    return this.http.get<ProjectDto>(ProjectsApi.query().project(slug), {
      collectionParams,
    });
  }

  delete(slug: string): Observable<ProcessResponseDto<string>> {
    return this.http.delete<ProcessResponseDto<string>>(
      ProjectsApi.command().project(slug)
    );
  }
}
