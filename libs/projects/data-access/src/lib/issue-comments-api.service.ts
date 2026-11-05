import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { CommentDto, CreateCommentDto } from '@vuestra/comments/api';
import { RequestBuilder } from '@vuestra/core/http';
import { ProjectIssuesApi } from '@vuestra/projects/api';
import { map, Observable } from 'rxjs';

export const ISSUE_COMMENTS_KEYS = {
  all: () => ['issueComments'] as const,
  issue: (projectSlug: string, businessId: string) =>
    [...ISSUE_COMMENTS_KEYS.all(), projectSlug, businessId] as const,
};

@Service()
export class IssueCommentsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    projectSlug: string,
    businessId: string,
    payload: ProcessRequestDto<CreateCommentDto>
  ): Observable<CommentDto> {
    return this.rb
      .post<
        ProcessResponseDto<CommentDto>,
        ProcessRequestDto<CreateCommentDto>
      >(
        ProjectIssuesApi.COMMAND_ISSUE_COMMENTS,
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
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CommentDto>> {
    return this.rb.get<CollectionDto<CommentDto>>(
      ProjectIssuesApi.QUERY_ISSUE_COMMENTS,
      {
        path: { projectSlug, id: businessId },
        query: collectionParams,
      }
    );
  }
}
