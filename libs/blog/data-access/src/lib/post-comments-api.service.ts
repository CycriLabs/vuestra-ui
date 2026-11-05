import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { BlogApi } from '@vuestra/blog/api';
import { CommentDto, CreateCommentDto } from '@vuestra/comments/api';
import { RequestBuilder } from '@vuestra/core/http';
import { map, Observable } from 'rxjs';

export const POST_COMMENTS_KEYS = {
  all: () => ['postsComments'] as const,
  post: (slug: string) => [...POST_COMMENTS_KEYS.all(), slug] as const,
};

@Service()
export class PostCommentsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    slug: string,
    payload: ProcessRequestDto<CreateCommentDto>
  ): Observable<CommentDto> {
    return this.rb
      .post<
        ProcessResponseDto<CommentDto>,
        ProcessRequestDto<CreateCommentDto>
      >(
        BlogApi.COMMAND_CREATE_COMMENT,
        { value: payload },
        {
          path: { slug },
        }
      )
      .pipe(map(response => response.data));
  }

  read(
    slug: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CommentDto>> {
    return this.rb.get<CollectionDto<CommentDto>>(BlogApi.QUERY_COMMENTS, {
      path: { slug },
      query: collectionParams,
    });
  }
}
