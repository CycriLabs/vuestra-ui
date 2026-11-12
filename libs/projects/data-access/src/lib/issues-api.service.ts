import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  BulkDeleteIssuesDto,
  BulkIssuesResultDto,
  BulkUpdateIssuesDto,
  IssueDto,
  IssuesApi,
  IssuesRequestParamDto,
} from '@vuestra/projects/api';
import { EMPTY, Observable } from 'rxjs';

export const ISSUES_KEYS = {
  all: () => ['issues'] as const,
  criteria: (criteria: CollectionRequestDto) =>
    [...ISSUES_KEYS.all(), 'criteria', criteria] as const,
  issue: (id: string) => [...ISSUES_KEYS.all(), 'issue', id] as const,
  children: (parentId: string, criteria: CollectionRequestDto) =>
    [...ISSUES_KEYS.all(), 'children', parentId, criteria] as const,
};

@Service()
export class IssuesApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    collectionParams: IssuesRequestParamDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.rb.get<CollectionDto<IssueDto>>(IssuesApi.QUERY_ISSUES, {
      query: collectionParams,
    });
  }

  readOne(id: string): Observable<IssueDto> {
    return this.rb.get<IssueDto>(IssuesApi.QUERY_ISSUE, {
      path: { id },
    });
  }

  /**
   * Changes the state and/or assignee of the issues in one request; the
   * result lists the issues the change failed for.
   */
  bulkUpdate(
    payload: ProcessRequestDto<BulkUpdateIssuesDto>
  ): Observable<ProcessResponseDto<BulkIssuesResultDto>> {
    if (payload.data.issueIds.length === 0) {
      return EMPTY;
    }

    return this.rb.post<
      ProcessResponseDto<BulkIssuesResultDto>,
      ProcessRequestDto<BulkUpdateIssuesDto>
    >(IssuesApi.COMMAND_ISSUES_BULK_UPDATE, { value: payload });
  }

  /**
   * Deletes the issues in one request; the result lists the issues that
   * could not be deleted.
   */
  bulkDelete(
    payload: ProcessRequestDto<BulkDeleteIssuesDto>
  ): Observable<ProcessResponseDto<BulkIssuesResultDto>> {
    if (payload.data.issueIds.length === 0) {
      return EMPTY;
    }

    return this.rb.post<
      ProcessResponseDto<BulkIssuesResultDto>,
      ProcessRequestDto<BulkDeleteIssuesDto>
    >(IssuesApi.COMMAND_ISSUES_BULK_DELETE, { value: payload });
  }

  readChildren(
    parentId: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<IssueDto>> {
    return this.rb.get<CollectionDto<IssueDto>>(
      IssuesApi.QUERY_ISSUE_CHILDREN,
      {
        path: { id: parentId },
        query: collectionParams,
      }
    );
  }
}
