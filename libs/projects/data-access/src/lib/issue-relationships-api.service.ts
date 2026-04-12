import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateIssueRelationshipDto,
  DeleteIssueRelationshipDto,
  IssueRelationshipDto,
  ProjectIssuesApi,
} from '@eam-js/projects/api';
import { map, Observable } from 'rxjs';

export const ISSUE_RELATIONSHIPS_KEYS = {
  relationships: (projectSlug: string, businessId: string) =>
    ['issueRelationships', projectSlug, businessId] as const,
};

@Injectable({ providedIn: 'root' })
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
