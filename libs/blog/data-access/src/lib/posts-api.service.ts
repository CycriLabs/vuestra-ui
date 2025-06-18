import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BlogApi, PostDto } from '@eam-js/blog/api';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
} from '@eam-js/core/http';
import { Observable } from 'rxjs';

export const POST_KEYS = {
  all: () => ['posts'] as const,
  post: (slug: string) => [...POST_KEYS.all(), slug] as const,
};

@Injectable({ providedIn: 'root' })
export class PostsApiService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(BlogApi);

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<PostDto>> {
    return this.http.get<CollectionDto<PostDto>>(
      this.api.queries.base(),
      createOptions({
        collectionParams,
      })
    );
  }

  readOne(slug: string): Observable<PostDto> {
    return this.http.get<PostDto>(this.api.queries.post(slug));
  }
}
