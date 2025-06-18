import { inject, Injectable } from '@angular/core';
import { BlogApi, CommentDto, CreateCommentDto } from '@eam-js/blog/api';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { Observable } from 'rxjs';

export const POST_COMMENTS_KEYS = {
  all: () => ['postsComments'] as const,
  post: (slug: string) => [...POST_COMMENTS_KEYS.all(), slug] as const,
};

@Injectable({ providedIn: 'root' })
export class PostCommentsApiService {
  readonly http = inject(HttpClientService);
  private readonly api = inject(BlogApi);

  create(slug: string, payload: CreateCommentDto): Observable<CommentDto> {
    return this.http.post<CommentDto>(
      this.api.commands.postComments(slug),
      payload
    );
  }

  read(
    slug: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CommentDto>> {
    return this.http.get<CollectionDto<CommentDto>>(
      this.api.queries.postComments(slug),
      {
        collectionParams,
      }
    );
  }
}
