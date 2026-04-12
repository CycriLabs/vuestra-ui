import { inject, Injectable } from '@angular/core';
import { CommentDto, CreateCommentDto } from '@eam-js/comments/api';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import { ProjectIssuesApi } from '@eam-js/projects/api';
import { map, Observable } from 'rxjs';

export const ISSUE_COMMENTS_KEYS = {
  all: () => ['issueComments'] as const,
  issue: (projectSlug: string, businessId: string) =>
    [...ISSUE_COMMENTS_KEYS.all(), projectSlug, businessId] as const,
};

@Injectable({ providedIn: 'root' })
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
