import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BlogApi } from '@eam-js/blog/api';
import { CommentDto, CreateCommentDto } from '@eam-js/comments/api';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import { map, Observable } from 'rxjs';

export const POST_COMMENTS_KEYS = {
  all: () => ['postsComments'] as const,
  post: (slug: string) => [...POST_COMMENTS_KEYS.all(), slug] as const,
};

@Injectable({ providedIn: 'root' })
export class PostCommentsApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(BlogApi);

  create(
    slug: string,
    payload: ProcessRequestDto<CreateCommentDto>
  ): Observable<CommentDto> {
    return this.http
      .post<
        ProcessResponseDto<CommentDto>
      >(this.api.commands.postComments(slug), payload)
      .pipe(map(response => response.data));
  }

  read(
    slug: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CommentDto>> {
    return this.http.get<CollectionDto<CommentDto>>(
      this.api.queries.postComments(slug),
      createOptions({
        collectionParams,
      })
    );
  }
}
