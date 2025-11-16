import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { IssueRevisionDto, ProjectIssuesApi } from '@eam-js/projects/api';
import { Observable } from 'rxjs';

export const ISSUE_ACTIVITY_KEYS = {
  revisions: (projectSlug: string, businessId: string) =>
    ['issueActivity', projectSlug, businessId] as const,
};

@Injectable({ providedIn: 'root' })
export class IssueRevisionsApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ProjectIssuesApi);

  read(
    projectSlug: string,
    businessId: string,
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<IssueRevisionDto>> {
    return this.http.get<CollectionDto<IssueRevisionDto>>(
      this.api.queries.revisions(projectSlug, businessId),
      createOptions({
        collectionParams,
      })
    );
  }
}
