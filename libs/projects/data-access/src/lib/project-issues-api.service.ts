import { HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateIssueDto,
  IssueDto,
  ProjectIssuesApi,
  UpdateIssueDto,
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
    collectionParams?: CollectionRequestDto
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
}
