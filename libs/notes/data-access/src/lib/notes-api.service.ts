import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@eam-js/backend/api';
import { RequestBuilder } from '@eam-js/core/http';
import {
  CreateNoteAssetDto,
  CreateNoteDto,
  CreateNoteVersionDto,
  NoteAssetDto,
  NoteBusinessEntity,
  NoteDto,
  NotesApi,
  NotesFilterDto,
  NoteSummaryDto,
  NoteTagDto,
  NoteVersionDto,
  NoteVersionSummaryDto,
  UpdateNoteDto,
} from '@eam-js/notes/api';
import { map, Observable } from 'rxjs';

export const NOTES_KEYS = {
  all: () => ['notes'] as const,
  entity: ({
    businessModule,
    businessType,
    businessIdentifier,
  }: NoteBusinessEntity) =>
    [
      ...NOTES_KEYS.all(),
      businessModule,
      businessType,
      businessIdentifier,
    ] as const,
  note: (id: string) => [...NOTES_KEYS.all(), id] as const,
  summaries: (filter: NotesFilterDto = {}) =>
    [...NOTES_KEYS.all(), 'summaries', filter] as const,
  recent: () => [...NOTES_KEYS.all(), 'recent'] as const,
  tags: () => [...NOTES_KEYS.all(), 'tags'] as const,
  backlinks: (id: string) => [...NOTES_KEYS.note(id), 'backlinks'] as const,
  versions: (id: string) => [...NOTES_KEYS.note(id), 'versions'] as const,
  version: (id: string, versionId: string) =>
    [...NOTES_KEYS.versions(id), versionId] as const,
  asset: (assetId: string) => ['notes-asset', assetId] as const,
};

@Service()
export class NotesApiService {
  private readonly rb = inject(RequestBuilder);

  create(payload: ProcessRequestDto<CreateNoteDto>): Observable<NoteDto> {
    return this.rb
      .post<
        ProcessResponseDto<NoteDto>,
        ProcessRequestDto<CreateNoteDto>
      >(NotesApi.COMMAND_NOTES, { value: payload })
      .pipe(map(response => response.data));
  }

  read(query?: CollectionRequestDto): Observable<CollectionDto<NoteDto>> {
    return this.rb.get<CollectionDto<NoteDto>>(NotesApi.QUERY_NOTES, {
      query,
    });
  }

  readOne(id: string): Observable<NoteDto> {
    return this.rb.get<NoteDto>(NotesApi.QUERY_NOTE, { path: { id } });
  }

  readForEntity(
    entity: NoteBusinessEntity,
    query?: CollectionRequestDto
  ): Observable<CollectionDto<NoteDto>> {
    return this.rb.get<CollectionDto<NoteDto>>(NotesApi.QUERY_ENTITY_NOTES, {
      path: { ...entity },
      query,
    });
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateNoteDto>
  ): Observable<NoteDto> {
    return this.rb
      .patch<
        ProcessResponseDto<NoteDto>,
        ProcessRequestDto<UpdateNoteDto>
      >(NotesApi.COMMAND_NOTE, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }

  delete(id: string): Observable<void> {
    return this.rb.delete<void>(NotesApi.COMMAND_NOTE, {
      path: { id },
    });
  }

  readSummaries(
    filter: NotesFilterDto = {}
  ): Observable<CollectionDto<NoteSummaryDto>> {
    return this.rb.get<CollectionDto<NoteSummaryDto>>(
      NotesApi.QUERY_SUMMARIES,
      { query: filter }
    );
  }

  readRecent(top = 20): Observable<CollectionDto<NoteSummaryDto>> {
    return this.rb.get<CollectionDto<NoteSummaryDto>>(NotesApi.QUERY_RECENT, {
      query: { $top: top },
    });
  }

  readTags(): Observable<CollectionDto<NoteTagDto>> {
    return this.rb.get<CollectionDto<NoteTagDto>>(NotesApi.QUERY_TAGS);
  }

  readBacklinks(id: string): Observable<CollectionDto<NoteSummaryDto>> {
    return this.rb.get<CollectionDto<NoteSummaryDto>>(
      NotesApi.QUERY_BACKLINKS,
      { path: { id } }
    );
  }

  readVersions(id: string): Observable<CollectionDto<NoteVersionSummaryDto>> {
    return this.rb.get<CollectionDto<NoteVersionSummaryDto>>(
      NotesApi.QUERY_VERSIONS,
      { path: { id }, query: { $top: 200 } }
    );
  }

  readVersion(id: string, versionId: string): Observable<NoteVersionDto> {
    return this.rb.get<NoteVersionDto>(NotesApi.QUERY_VERSION, {
      path: { id, versionId },
    });
  }

  createVersion(
    id: string,
    payload: ProcessRequestDto<CreateNoteVersionDto>
  ): Observable<NoteVersionSummaryDto> {
    return this.rb
      .post<
        ProcessResponseDto<NoteVersionSummaryDto>,
        ProcessRequestDto<CreateNoteVersionDto>
      >(NotesApi.COMMAND_VERSIONS, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }

  restoreVersion(id: string, versionId: string): Observable<NoteDto> {
    return this.rb
      .post<
        ProcessResponseDto<NoteDto>,
        ProcessRequestDto<Record<string, never>>
      >(NotesApi.COMMAND_RESTORE_VERSION, { value: { data: {}, metadata: {} } }, { path: { id, versionId } })
      .pipe(map(response => response.data));
  }

  visit(id: string): Observable<void> {
    return this.rb
      .post<
        ProcessResponseDto<void>,
        ProcessRequestDto<Record<string, never>>
      >(NotesApi.COMMAND_VISIT, { value: { data: {}, metadata: {} } }, { path: { id } })
      .pipe(map(() => undefined));
  }

  readAssets(id: string): Observable<CollectionDto<NoteAssetDto>> {
    return this.rb.get<CollectionDto<NoteAssetDto>>(NotesApi.QUERY_ASSETS, {
      path: { id },
    });
  }

  uploadAsset(
    id: string,
    file: Blob,
    fileName: string
  ): Observable<NoteAssetDto> {
    const data = new FormData();
    data.append('file', file, fileName);
    data.append(
      'payload',
      JSON.stringify({
        data: {
          fileName,
          mimeType: file.type || 'application/octet-stream',
        } satisfies CreateNoteAssetDto,
        metadata: {},
      })
    );
    return this.rb
      .post<
        ProcessResponseDto<NoteAssetDto>,
        FormData
      >(NotesApi.COMMAND_ASSETS, { value: data }, { path: { id } })
      .pipe(map(response => response.data));
  }

  downloadAsset(assetId: string): Observable<Blob> {
    return this.rb.get<Blob>(NotesApi.QUERY_ASSET_DOWNLOAD, {
      path: { assetId },
      responseType: 'blob',
    });
  }
}
