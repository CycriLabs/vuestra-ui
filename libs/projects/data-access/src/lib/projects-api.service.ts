import { Injectable } from '@angular/core';
import { HttpClientService } from '@eam-js/common/http';
import { ProjectDto } from '@eam-js/projects/api';
import { Observable, of } from 'rxjs';

@Injectable()
export class ProjectsApiService {
  constructor(private readonly http: HttpClientService) {}

  create(project: ProjectDto): Observable<ProjectDto> {
    return this.http.post<ProjectDto>('projects', project);
  }

  read(): Observable<ProjectDto[]> {
    return this.http.get<ProjectDto[]>('projects');
  }

  readById(id: number): Observable<ProjectDto> {
    return this.http.get<ProjectDto>(`projects/${id}`);
  }

  delete(id: number): Observable<any> {
    return this.http.delete<ProjectDto>(`projects/${id}`);
  }
}
