import { inject, Injectable } from '@angular/core';
import { CollectionDto, CollectionRequestDto } from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import { IssueRevisionDto, ProjectIssuesApi } from '@eam-js/projects/api';
import { Observable } from 'rxjs';

export const ISSUE_ACTIVITY_KEYS = {
  revisions: (projectSlug: string, businessId: string) =>
    ['issueActivity', projectSlug, businessId] as const,
};

@Injectable({ providedIn: 'root' })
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
