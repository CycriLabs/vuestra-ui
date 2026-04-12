import { inject, Injectable } from '@angular/core';
import { BlogApi } from '@eam-js/blog/api';
import { CommentDto, CreateCommentDto } from '@eam-js/comments/api';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import { map, Observable } from 'rxjs';

export const POST_COMMENTS_KEYS = {
  all: () => ['postsComments'] as const,
  post: (slug: string) => [...POST_COMMENTS_KEYS.all(), slug] as const,
};

@Injectable({ providedIn: 'root' })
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
