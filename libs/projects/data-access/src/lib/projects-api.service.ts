import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/common/http';
import { ProjectDto } from '@eam-js/projects/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProjectsApiService {
  constructor(private readonly http: HttpClientService) {}

  create(project: ProjectDto): Observable<ProjectDto> {
    return this.http.post<ProjectDto>('projects', project);
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<ProjectDto>> {
    return this.http.get<CollectionDto<ProjectDto>>('projects', {
      collectionParams,
    });
  }

  readById(
    id: number,
    collectionParams?: CollectionRequestDto
  ): Observable<ProjectDto> {
    return this.http.get<ProjectDto>(`projects/${id}`, { collectionParams });
  }

  delete(id: number): Observable<any> {
    return this.http.delete<ProjectDto>(`projects/${id}`);
  }
}
