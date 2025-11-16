import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateIssueDto,
  IssueDto,
  ProjectIssuesApi,
  UpdateIssueDto,
} from '@eam-js/projects/api';
import { map, Observable, of } from 'rxjs';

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
    options?: {
      context?: HttpContext;
      collectionParams?: CollectionRequestDto;
    }
  ): Observable<IssueDto> {
    return this.http.get<IssueDto>(
      this.api.queries.projectIssues(projectSlug, businessId),
      createOptions(options)
    );
  }

  update(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<UpdateIssueDto>
  ): Observable<void> {
    return this.http.post<void>(
      this.api.commands.projectIssues(projectSlug, businessId),
      payload
    );
  }

  delete(projectSlug: string, businessId: string): Observable<void> {
    return this.http.delete<void>(
      this.api.commands.projectIssues(projectSlug, businessId)
    );
  }

  bulkDelete(issues: IssueDto[]): Observable<void> {
    if (issues.length === 0) {
      return of();
    }

    // TODO: Adjust API to support bulk delete
    return this.http.delete<void>(
      this.api.commands.projectIssues(
        issues[0].project.slug,
        issues[0].businessId
      )
    );
  }
}
