import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  EntityRequestDto,
  HttpClientService,
} from '@eam-js/common/http';
import { CreateProjectDto, ProjectDto } from '@eam-js/projects/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProjectsApiService {
  constructor(private readonly http: HttpClientService) {}

  create(project: CreateProjectDto): Observable<ProjectDto> {
    return this.http.post<ProjectDto>('projects', project);
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<ProjectDto>> {
    return this.http.get<CollectionDto<ProjectDto>>('projects', {
      collectionParams,
    });
  }

  readOne(
    slug: string,
    collectionParams?: EntityRequestDto
  ): Observable<ProjectDto> {
    return this.http.get<ProjectDto>(`projects/${slug}`, { collectionParams });
  }

  delete(slug: string): Observable<any> {
    return this.http.delete<ProjectDto>(`projects/${slug}`);
  }
}
