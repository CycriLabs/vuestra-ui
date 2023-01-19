import { Injectable } from '@angular/core';
import { BlogApi, CreatePostDto, PostDto } from '@eam-js/blog/api';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PostsApiService {
  constructor(private readonly http: HttpClientService) {}

  create(payload: CreatePostDto): Observable<PostDto> {
    return this.http.post<PostDto>(BlogApi.posts(), payload);
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<PostDto>> {
    return this.http.get<CollectionDto<PostDto>>(BlogApi.posts(), {
      collectionParams,
    });
  }

  readOne(slug: string): Observable<PostDto> {
    return this.http.get<PostDto>(`${BlogApi.posts()}/${slug}`);
  }
}
