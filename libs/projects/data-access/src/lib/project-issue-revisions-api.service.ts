import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  EntityRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import {
  IssueRevisionDto,
  ProjectIssueRevisionsApi,
} from '@eam-js/projects/api';
import { Observable } from 'rxjs';

export const PROJECT_ISSUE_ACTIVITY_KEYS = {
  revisions: (projectSlug: string, businessId: string) =>
    ['projectIssueActivity', projectSlug, businessId] as const,
};

@Injectable({ providedIn: 'root' })
export class ProjectIssueRevisionsApiService {
  readonly http = inject(HttpClientService);
  private readonly api = inject(ProjectIssueRevisionsApi);

  read(
    projectSlug: string,
    businessId: string,
    collectionParams?: EntityRequestDto
  ): Observable<CollectionDto<IssueRevisionDto>> {
    return this.http.get<CollectionDto<IssueRevisionDto>>(
      this.api.queries.revisions(projectSlug, businessId),
      {
        collectionParams,
      }
    );
  }
}
