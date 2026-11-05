import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateIssueDto,
  IssueDto,
  IssuesRequestParamDto,
  ProjectIssuesApi,
  RankIssueDto,
  UpdateIssueDto,
} from '@vuestra/projects/api';
import { map, Observable } from 'rxjs';

export const PROJECT_ISSUES_KEYS = {
  all: () => ['projectIssues'] as const,
  issues: (projectSlug: string) =>
    [...PROJECT_ISSUES_KEYS.all(), projectSlug] as const,
  issue: (projectSlug: string, businessId: string) =>
    [...PROJECT_ISSUES_KEYS.all(), projectSlug, businessId] as const,
};

@Service()
export class ProjectIssuesApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    projectSlug: string,
    issue: ProcessRequestDto<CreateIssueDto>
  ): Observable<IssueDto> {
    return this.rb
      .post<ProcessResponseDto<IssueDto>, ProcessRequestDto<CreateIssueDto>>(
        ProjectIssuesApi.COMMAND_ISSUES,
        { value: issue },
        {
          path: { projectSlug },
        }
      )
      .pipe(map(response => response.data));
  }

  read(
    projectSlug: string,
    collectionParams?: IssuesRequestParamDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.rb.get<CollectionDto<IssueDto>>(ProjectIssuesApi.QUERY_ISSUES, {
      path: { projectSlug },
      query: collectionParams,
    });
  }

  readOne(
    projectSlug: string,
    businessId: string,
    options?: {
      context?: HttpContext;
      collectionParams?: CollectionRequestDto;
    }
  ): Observable<IssueDto> {
    return this.rb.get<IssueDto>(ProjectIssuesApi.QUERY_ISSUE, {
      path: { projectSlug, id: businessId },
      query: options?.collectionParams,
      context: options?.context,
    });
  }

  update(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<UpdateIssueDto>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<UpdateIssueDto>>(
      ProjectIssuesApi.COMMAND_ISSUE,
      { value: payload },
      {
        path: { projectSlug, id: businessId },
      }
    );
  }

  delete(projectSlug: string, businessId: string): Observable<void> {
    return this.rb.delete<void>(ProjectIssuesApi.COMMAND_ISSUE, {
      path: { projectSlug, id: businessId },
    });
  }

  /**
   * Moves the issue directly before or after another issue of the project;
   * lists sorted by `rank` show the new order.
   */
  rank(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<RankIssueDto>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<RankIssueDto>>(
      ProjectIssuesApi.COMMAND_ISSUE_RANK,
      { value: payload },
      {
        path: { projectSlug, id: businessId },
      }
    );
  }
}
