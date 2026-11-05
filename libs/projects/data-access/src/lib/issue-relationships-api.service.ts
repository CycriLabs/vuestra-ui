import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateIssueRelationshipDto,
  DeleteIssueRelationshipDto,
  IssueRelationshipDto,
  ProjectIssuesApi,
} from '@vuestra/projects/api';
import { map, Observable } from 'rxjs';

export const ISSUE_RELATIONSHIPS_KEYS = {
  relationships: (projectSlug: string, businessId: string) =>
    ['issueRelationships', projectSlug, businessId] as const,
};

@Service()
export class IssueRelationshipsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<CreateIssueRelationshipDto>
  ): Observable<IssueRelationshipDto> {
    return this.rb
      .post<
        ProcessResponseDto<IssueRelationshipDto>,
        ProcessRequestDto<CreateIssueRelationshipDto>
      >(
        ProjectIssuesApi.COMMAND_ISSUE_CREATE_RELATIONSHIP,
        { value: payload },
        {
          path: { projectSlug, id: businessId },
        }
      )
      .pipe(map(response => response.data));
  }

  read(
    projectSlug: string,
    businessId: string,
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<IssueRelationshipDto>> {
    return this.rb.get<CollectionDto<IssueRelationshipDto>>(
      ProjectIssuesApi.QUERY_ISSUE_RELATIONSHIPS,
      {
        path: { projectSlug, id: businessId },
        query: collectionParams,
      }
    );
  }

  remove(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<DeleteIssueRelationshipDto>
  ): Observable<string> {
    return this.rb
      .post<
        ProcessResponseDto<string>,
        ProcessRequestDto<DeleteIssueRelationshipDto>
      >(
        ProjectIssuesApi.COMMAND_ISSUE_REMOVE_RELATIONSHIP,
        { value: payload },
        {
          path: { projectSlug, id: businessId },
        }
      )
      .pipe(map(response => response.data));
  }
}
