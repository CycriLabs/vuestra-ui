import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
  EntityRequestDto,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateIssueDto,
  IssueDto,
  ProjectIssuesApi,
} from '@eam-js/projects/api';
import { map, Observable } from 'rxjs';

export const PROJECT_ISSUES_KEYS = {
  all: () => ['projectIssues'] as const,
  issues: (projectSlug: string) =>
    [...PROJECT_ISSUES_KEYS.all(), projectSlug] as const,
  issue: (projectSlug: string, businessId: string) =>
    [...PROJECT_ISSUES_KEYS.all(), projectSlug, businessId] as const,
};

@Injectable({ providedIn: 'root' })
export class ProjectIssuesApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ProjectIssuesApi);

  create(
    projectSlug: string,
    issue: ProcessRequestDto<CreateIssueDto>
  ): Observable<IssueDto> {
    const url = this.api.commands.issues(projectSlug);
    return this.http
      .post<ProcessResponseDto<IssueDto>>(url, issue)
      .pipe(map(response => response.data));
  }

  read(
    projectSlug: string,
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.http.get<CollectionDto<IssueDto>>(
      this.api.queries.issues(projectSlug),
      createOptions({
        collectionParams,
      })
    );
  }

  readOne(
    projectSlug: string,
    businessId: string,
    collectionParams?: EntityRequestDto
  ): Observable<IssueDto> {
    return this.http.get<IssueDto>(
      this.api.queries.projectIssues(projectSlug, businessId),
      createOptions({
        collectionParams,
      })
    );
  }

  delete(projectSlug: string, businessId: string): Observable<IssueDto> {
    return this.http.delete<IssueDto>(
      this.api.commands.projectIssues(projectSlug, businessId)
    );
  }
}
