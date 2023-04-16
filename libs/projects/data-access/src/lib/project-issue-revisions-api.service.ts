import { Injectable } from '@angular/core';
import {
  CollectionDto,
  EntityRequestDto,
  HttpClientService,
} from '@eam-js/common/http';
import { IssueRevisionDto } from '@eam-js/issues/api';
import { ProjectIssueRevisionsApi } from '@eam-js/projects/api';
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
      ProjectIssueRevisionsApi.revisions(projectSlug, businessId),
      {
        collectionParams,
      }
    );
  }
}
