import { Injectable } from '@angular/core';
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

@Injectable({ providedIn: 'root' })
export class ProjectIssueRevisionsApiService
  implements ProjectIssueRevisionsApi
{
  constructor(private readonly http: HttpClientService) {}

  read(
    projectSlug: string,
    businessId: string,
    collectionParams?: EntityRequestDto
  ): Observable<CollectionDto<IssueRevisionDto>> {
    return this.http.get<CollectionDto<IssueRevisionDto>>(
      ProjectIssueRevisionsApi.query.revisions(projectSlug, businessId),
      {
        collectionParams,
      }
    );
  }
}
