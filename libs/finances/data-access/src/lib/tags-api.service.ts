import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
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
  private readonly http = inject(HttpClient);
  private readonly api = inject(TagsApi);

  create(payload: ProcessRequestDto<CreateTagDto>): Observable<TagDto> {
    return this.http
      .post<ProcessResponseDto<TagDto>>(this.api.commands.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<TagDto>> {
    return this.http.get<CollectionDto<TagDto>>(
      this.api.queries.base(),
      createOptions({
        collectionParams,
      })
    );
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateTagDto>
  ): Observable<void> {
    return this.http.patch<void>(this.api.commands.tag(id), payload);
  }
}
