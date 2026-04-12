import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateTagDto,
  TagDto,
  TagsApi,
  UpdateTagDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

export const TAGS_KEYS = {
  all: () => ['tags'],
};

@Injectable({ providedIn: 'root' })
export class TagsApiService {
  private readonly rb = inject(RequestBuilder);

  create(payload: ProcessRequestDto<CreateTagDto>): Observable<TagDto> {
    return this.rb
      .post<
        ProcessResponseDto<TagDto>,
        ProcessRequestDto<CreateTagDto>
      >(TagsApi.COMMAND_TAGS, { value: payload })
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<TagDto>> {
    return this.rb.get<CollectionDto<TagDto>>(TagsApi.QUERY_TAGS, {
      query: collectionParams,
    });
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateTagDto>
  ): Observable<void> {
    return this.rb.patch<void, ProcessRequestDto<UpdateTagDto>>(
      TagsApi.COMMAND_TAG,
      { value: payload },
      { path: { id } }
    );
  }
}
