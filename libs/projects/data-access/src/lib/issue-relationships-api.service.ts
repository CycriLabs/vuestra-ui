import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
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
  private readonly http = inject(HttpClient);
  private readonly api = inject(ProjectIssuesApi);

  create(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<CreateIssueRelationshipDto>
  ): Observable<IssueRelationshipDto> {
    return this.http
      .post<
        ProcessResponseDto<IssueRelationshipDto>
      >(this.api.commands.createRelationship(projectSlug, businessId), payload)
      .pipe(map(response => response.data));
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

  remove(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<DeleteIssueRelationshipDto>
  ): Observable<string> {
    return this.http
      .post<
        ProcessResponseDto<string>
      >(this.api.commands.removeRelationship(projectSlug, businessId), payload)
      .pipe(map(response => response.data));
  }
}
