import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CommentDto, CreateCommentDto } from '@eam-js/comments/api';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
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
  private readonly http = inject(HttpClient);
  private readonly api = inject(ProjectIssuesApi);

  create(
    slug: string,
    businessId: string,
    payload: ProcessRequestDto<CreateCommentDto>
  ): Observable<CommentDto> {
    return this.http
      .post<
        ProcessResponseDto<CommentDto>
      >(this.api.commands.comments(slug, businessId), payload)
      .pipe(map(response => response.data));
  }

  read(
    slug: string,
    businessId: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CommentDto>> {
    return this.http.get<CollectionDto<CommentDto>>(
      this.api.queries.comments(slug, businessId),
      createOptions({
        collectionParams,
      })
    );
  }
}
