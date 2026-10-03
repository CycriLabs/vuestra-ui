import { inject, Injectable } from '@angular/core';
import { CollectionDto, CollectionRequestDto } from '@eam-js/backend/api';
import { BlogApi, PostDto } from '@eam-js/blog/api';
import { RequestBuilder } from '@eam-js/core/http';
import { Observable } from 'rxjs';

export const POST_KEYS = {
  all: () => ['posts'] as const,
  post: (slug: string) => [...POST_KEYS.all(), slug] as const,
};

@Injectable({ providedIn: 'root' })
export class PostsApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<PostDto>> {
    return this.rb.get<CollectionDto<PostDto>>(BlogApi.QUERY_POSTS, {
      query: collectionParams,
    });
  }

  readOne(slug: string): Observable<PostDto> {
    return this.rb.get<PostDto>(BlogApi.QUERY_POST, {
      path: { slug },
    });
  }
}
