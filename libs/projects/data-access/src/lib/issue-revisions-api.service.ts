import { inject, Service } from '@angular/core';
import { CollectionDto, CollectionRequestDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import { IssueRevisionDto, ProjectIssuesApi } from '@vuestra/projects/api';
import { Observable } from 'rxjs';

export const ISSUE_ACTIVITY_KEYS = {
  revisions: (projectSlug: string, businessId: string) =>
    ['issueActivity', projectSlug, businessId] as const,
};

@Service()
export class IssueRevisionsApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    projectSlug: string,
    businessId: string,
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<IssueRevisionDto>> {
    return this.rb.get<CollectionDto<IssueRevisionDto>>(
      ProjectIssuesApi.QUERY_ISSUE_REVISIONS,
      {
        path: { projectSlug, id: businessId },
        query: collectionParams,
      }
    );
  }
}
