import { inject, Injectable } from '@angular/core';
import { BlogApi, CommentDto, CreateCommentDto } from '@eam-js/blog/api';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PostCommentsApiService {
  readonly http = inject(HttpClientService);

  create(slug: string, payload: CreateCommentDto): Observable<CommentDto> {
    return this.http.post<CommentDto>(
      BlogApi.command.postComments(slug),
      payload
    );
  }

  read(
    slug: string,
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CommentDto>> {
    return this.http.get<CollectionDto<CommentDto>>(
      BlogApi.query.postComments(slug),
      {
        collectionParams,
      }
    );
  }
}
