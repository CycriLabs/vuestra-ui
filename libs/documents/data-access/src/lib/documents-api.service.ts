import { HttpEvent, HttpEventType } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateDocumentDto,
  CreateDocumentFolderDto,
  DocumentDto,
  DocumentFolderDto,
  DocumentsApi,
  DocumentsFilterParamDto,
  DocumentStatisticsDto,
  DocumentTagDto,
  DocumentVersionDto,
  UpdateDocumentDto,
  UpdateDocumentFolderDto,
} from '@vuestra/documents/api';
import { filter, map, Observable } from 'rxjs';

export const DOCUMENTS_KEYS = {
  all: () => ['documents'] as const,
  lists: () => [...DOCUMENTS_KEYS.all(), 'list'] as const,
  list: (filter: DocumentsFilterParamDto) =>
    [...DOCUMENTS_KEYS.lists(), filter] as const,
  document: (id: string) => [...DOCUMENTS_KEYS.all(), 'document', id] as const,
  versions: (id: string) => [...DOCUMENTS_KEYS.all(), 'versions', id] as const,
  tags: () => [...DOCUMENTS_KEYS.all(), 'tags'] as const,
  folders: () => [...DOCUMENTS_KEYS.all(), 'folders'] as const,
  statistics: () => [...DOCUMENTS_KEYS.all(), 'statistics'] as const,
};

/** Progress of an upload, followed by the stored document. */
export type DocumentUploadEvent =
  | { type: 'progress'; loaded: number; total: number | null }
  | { type: 'done'; document: DocumentDto };

@Service()
export class DocumentsApiService {
  private readonly rb = inject(RequestBuilder);

  read(
    query: DocumentsFilterParamDto = {}
  ): Observable<CollectionDto<DocumentDto>> {
    return this.rb.get<CollectionDto<DocumentDto>>(
      DocumentsApi.QUERY_DOCUMENTS,
      { query }
    );
  }

  readOne(id: string): Observable<DocumentDto> {
    return this.rb.get<DocumentDto>(DocumentsApi.QUERY_DOCUMENT, {
      path: { id },
    });
  }

  download(id: string): Observable<Blob> {
    return this.rb.get<Blob>(DocumentsApi.QUERY_DOWNLOAD, {
      responseType: 'blob',
      path: { id },
    });
  }

  readVersions(id: string): Observable<CollectionDto<DocumentVersionDto>> {
    return this.rb.get<CollectionDto<DocumentVersionDto>>(
      DocumentsApi.QUERY_VERSIONS,
      { path: { id } }
    );
  }

  downloadVersion(id: string, version: number): Observable<Blob> {
    return this.rb.get<Blob>(DocumentsApi.QUERY_VERSION_DOWNLOAD, {
      responseType: 'blob',
      path: { id, version },
    });
  }

  readTags(): Observable<CollectionDto<DocumentTagDto>> {
    return this.rb.get<CollectionDto<DocumentTagDto>>(DocumentsApi.QUERY_TAGS);
  }

  readFolders(): Observable<CollectionDto<DocumentFolderDto>> {
    return this.rb.get<CollectionDto<DocumentFolderDto>>(
      DocumentsApi.QUERY_FOLDERS
    );
  }

  readStatistics(): Observable<DocumentStatisticsDto> {
    return this.rb.get<DocumentStatisticsDto>(DocumentsApi.QUERY_STATISTICS);
  }

  /**
   * Uploads a file as a new document (status `DRAFT`) and reports the
   * progress of the upload.
   */
  upload(
    file: File,
    payload: ProcessRequestDto<CreateDocumentDto>
  ): Observable<DocumentUploadEvent> {
    const data = new FormData();
    data.append('document', file, file.name);
    data.append('payload', JSON.stringify(payload));
    return this.uploadEvents(DocumentsApi.COMMAND_UPLOAD_DOCUMENT, data, {});
  }

  /** Uploads a file as the new current version of a document. */
  uploadVersion(id: string, file: File): Observable<DocumentUploadEvent> {
    const data = new FormData();
    data.append('document', file, file.name);
    return this.uploadEvents(DocumentsApi.COMMAND_VERSIONS, data, { id });
  }

  /** Makes the content of a previous version the new current version. */
  restoreVersion(id: string, version: number): Observable<DocumentDto> {
    return this.rb
      .post<
        ProcessResponseDto<DocumentDto>,
        undefined
      >(DocumentsApi.COMMAND_VERSION_RESTORE, { value: undefined }, { path: { id, version } })
      .pipe(map(response => response.data));
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateDocumentDto>
  ): Observable<DocumentDto> {
    return this.rb
      .patch<
        ProcessResponseDto<DocumentDto>,
        ProcessRequestDto<UpdateDocumentDto>
      >(DocumentsApi.COMMAND_DOCUMENT, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }

  /** Moves the document to the trash. */
  delete(id: string): Observable<void> {
    return this.rb
      .delete<ProcessResponseDto<void>>(DocumentsApi.COMMAND_DOCUMENT, {
        path: { id },
      })
      .pipe(map(() => undefined));
  }

  createFolder(
    payload: ProcessRequestDto<CreateDocumentFolderDto>
  ): Observable<DocumentFolderDto> {
    return this.rb
      .post<
        ProcessResponseDto<DocumentFolderDto>,
        ProcessRequestDto<CreateDocumentFolderDto>
      >(DocumentsApi.COMMAND_FOLDERS, { value: payload })
      .pipe(map(response => response.data));
  }

  updateFolder(
    id: string,
    payload: ProcessRequestDto<UpdateDocumentFolderDto>
  ): Observable<DocumentFolderDto> {
    return this.rb
      .patch<
        ProcessResponseDto<DocumentFolderDto>,
        ProcessRequestDto<UpdateDocumentFolderDto>
      >(DocumentsApi.COMMAND_FOLDER, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }

  /** Deletes the folder; its documents and subfolders move to its parent. */
  deleteFolder(id: string): Observable<void> {
    return this.rb
      .delete<ProcessResponseDto<void>>(DocumentsApi.COMMAND_FOLDER, {
        path: { id },
      })
      .pipe(map(() => undefined));
  }

  private uploadEvents(
    operationPath: string,
    data: FormData,
    path: Record<string, string>
  ): Observable<DocumentUploadEvent> {
    return this.rb
      .events<
        ProcessResponseDto<DocumentDto>,
        FormData
      >('POST', operationPath, { value: data }, { path, reportProgress: true })
      .pipe(
        map(event => toUploadEvent(event)),
        filter(event => event !== null)
      );
  }
}

function toUploadEvent(
  event: HttpEvent<ProcessResponseDto<DocumentDto>>
): DocumentUploadEvent | null {
  switch (event.type) {
    case HttpEventType.UploadProgress:
      return {
        type: 'progress',
        loaded: event.loaded,
        total: event.total ?? null,
      };
    case HttpEventType.Response:
      return event.body ? { type: 'done', document: event.body.data } : null;
    default:
      return null;
  }
}
