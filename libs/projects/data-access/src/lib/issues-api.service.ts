import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto } from '@eam-js/core/processes';
import {
  BulkDeleteIssuesDto,
  IssueDto,
  IssuesApi,
  IssuesRequestParamDto,
} from '@eam-js/projects/api';
import { Observable, of } from 'rxjs';

export const ISSUES_KEYS = {
  all: () => ['issues'] as const,
  criteria: (criteria: CollectionRequestDto) =>
    [...ISSUES_KEYS.all(), 'criteria', criteria] as const,
  issue: (id: string) => [...ISSUES_KEYS.all(), 'issue', id] as const,
  children: (parentId: string, criteria: CollectionRequestDto) =>
    [...ISSUES_KEYS.all(), 'children', parentId, criteria] as const,
};

@Injectable({ providedIn: 'root' })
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

  bulkDelete(
    payload: ProcessRequestDto<BulkDeleteIssuesDto>
  ): Observable<void> {
    if (payload.data.issueIds.length === 0) {
      return of();
    }

    return this.rb.post<void, ProcessRequestDto<BulkDeleteIssuesDto>>(
      IssuesApi.COMMAND_ISSUES_BULK_DELETE,
      {
        value: payload,
      }
    );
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
