import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { ProcessRequestDto } from '@eam-js/core/processes';
import {
  CreateIssueRelationshipDto,
  IssueRelationshipDto,
  ProjectIssuesApi,
} from '@eam-js/projects/api';
import { Observable } from 'rxjs';

export const ISSUE_RELATIONSHIPS_KEYS = {
  relationships: (projectSlug: string, businessId: string) =>
    ['issueRelationships', projectSlug, businessId] as const,
};

@Injectable({ providedIn: 'root' })
export class IssueRelationshipsApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ProjectIssuesApi);

  create(
    projectSlug: string,
    businessId: string,
    dto: ProcessRequestDto<CreateIssueRelationshipDto>
  ): Observable<IssueRelationshipDto> {
    return this.http.post<IssueRelationshipDto>(
      this.api.commands.relationships(projectSlug, businessId),
      dto
    );
  }

  read(
    projectSlug: string,
    businessId: string,
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<IssueRelationshipDto>> {
    return this.http.get<CollectionDto<IssueRelationshipDto>>(
      this.api.queries.relationships(projectSlug, businessId),
      createOptions({
        collectionParams,
      })
    );
  }
}
