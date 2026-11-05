import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  AddTagDto,
  CreateTagDto,
  TagDto,
  TagsApi,
  UpdateTagDto,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const TAGS_KEYS = {
  all: () => ['tags'],
  entry: (entryId: string) => [...TAGS_KEYS.all(), 'entry', entryId],
};

@Service()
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

  /** Reads the tags of a ledger entry (transaction, trade or valuation). */
  readEntryTags(entryId: string): Observable<CollectionDto<TagDto>> {
    return this.rb.get<CollectionDto<TagDto>>(TagsApi.QUERY_ENTRY_TAGS, {
      path: { entryId },
    });
  }

  addEntryTag(
    entryId: string,
    payload: ProcessRequestDto<AddTagDto>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<AddTagDto>>(
      TagsApi.COMMAND_ENTRY_TAGS,
      { value: payload },
      { path: { entryId } }
    );
  }

  removeEntryTag(
    entryId: string,
    tagId: string,
    payload: ProcessRequestDto<unknown>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<unknown>>(
      TagsApi.COMMAND_DELETE_ENTRY_TAG,
      { value: payload },
      { path: { entryId, tagId } }
    );
  }
}
