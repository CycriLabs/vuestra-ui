import { inject, Injectable } from '@angular/core';
import { BlogApi, PostDto } from '@eam-js/blog/api';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PostsApiService {
  #http = inject(HttpClientService);
  private readonly api = inject(BlogApi);

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<PostDto>> {
    return this.#http.get<CollectionDto<PostDto>>(this.api.queries.base(), {
      collectionParams,
    });
  }

  readOne(slug: string): Observable<PostDto> {
    return this.#http.get<PostDto>(this.api.queries.post(slug));
  }
}
