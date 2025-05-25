import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CreateTagDto,
  TagDto,
  TagsApi,
  UpdateTagDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TagsApiService {
  #http = inject(HttpClientService);
  private readonly api = inject(TagsApi);

  create(payload: ProcessRequestDto<CreateTagDto>): Observable<TagDto> {
    return this.#http
      .post<ProcessResponseDto<TagDto>>(this.api.commands.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<TagDto>> {
    return this.#http.get<CollectionDto<TagDto>>(this.api.queries.base(), {
      collectionParams,
    });
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateTagDto>
  ): Observable<void> {
    return this.#http.patch<void>(this.api.commands.tag(id), payload);
  }
}
