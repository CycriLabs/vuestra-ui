import { inject, Service } from '@angular/core';
import { CollectionDto, CollectionRequestDto } from '@vuestra/backend/api';
import { BlogApi, PostDto } from '@vuestra/blog/api';
import { RequestBuilder } from '@vuestra/core/http';
import { Observable } from 'rxjs';

export const POST_KEYS = {
  all: () => ['posts'] as const,
  post: (slug: string) => [...POST_KEYS.all(), slug] as const,
};

@Service()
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
