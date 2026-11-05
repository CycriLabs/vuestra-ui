import { inject, Service } from '@angular/core';
import { CollectionDto, CollectionRequestDto } from '@vuestra/backend/api';
import { CommentDto, CommentsApi } from '@vuestra/comments/api';
import { RequestBuilder } from '@vuestra/core/http';
import { Observable } from 'rxjs';

/** Business type the backend relates every issue comment to. */
export const PROJECT_RELATED_ENTITY_TYPE = 'PROJECT';

export const PROJECT_COMMENTS_KEYS = {
  all: () => ['projectComments'] as const,
  comments: (projectSlug: string) =>
    [...PROJECT_COMMENTS_KEYS.all(), projectSlug] as const,
};

/**
 * Reads the comments of all issues of a project. Comments on issues are
 * related to the project of the issue, which allows filtering them by it.
 */
@Service()
export class ProjectCommentsApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    projectSlug: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CommentDto>> {
    return this.rb.get<CollectionDto<CommentDto>>(CommentsApi.QUERY_COMMENTS, {
      query: {
        ...collectionParams,
        relatedEntityBusinessType: PROJECT_RELATED_ENTITY_TYPE,
        relatedEntityBusinessIdentifier: projectSlug,
      },
    });
  }
}
