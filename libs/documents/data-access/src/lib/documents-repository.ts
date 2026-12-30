import { inject, Service } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import {
  keepPreviousData,
  mutationOptions,
  QueryClient,
  queryOptions,
} from '@vuestra/core/http';
import {
  CreateDocumentDto,
  CreateDocumentFolderDto,
  DocumentDto,
  DocumentsFilterParamDto,
  UpdateDocumentDto,
  UpdateDocumentFolderDto,
} from '@vuestra/documents/api';
import { lastValueFrom, Observable, tap } from 'rxjs';
import {
  DOCUMENTS_KEYS,
  DocumentsApiService,
  DocumentUploadEvent,
} from './documents-api.service';

const STALE_TIME = 10_000;

/** Server state of the documents area. */
@Service()
export class DocumentsRepository {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(DocumentsApiService);

  documents(filter: DocumentsFilterParamDto = {}) {
    return queryOptions({
      queryKey: DOCUMENTS_KEYS.list(filter),
      queryFn: () => lastValueFrom(this.service.read(filter)),
      staleTime: STALE_TIME,
      placeholderData: keepPreviousData,
    });
  }

  document(id: string) {
    return queryOptions({
      queryKey: DOCUMENTS_KEYS.document(id),
      queryFn: () => lastValueFrom(this.service.readOne(id)),
      staleTime: STALE_TIME,
    });
  }

  versions(id: string) {
    return queryOptions({
      queryKey: DOCUMENTS_KEYS.versions(id),
      queryFn: () => lastValueFrom(this.service.readVersions(id)),
      staleTime: STALE_TIME,
    });
  }

  tags() {
    return queryOptions({
      queryKey: DOCUMENTS_KEYS.tags(),
      queryFn: () => lastValueFrom(this.service.readTags()),
      staleTime: STALE_TIME,
    });
  }

  folders() {
    return queryOptions({
      queryKey: DOCUMENTS_KEYS.folders(),
      queryFn: () => lastValueFrom(this.service.readFolders()),
      staleTime: STALE_TIME,
    });
  }

  statistics() {
    return queryOptions({
      queryKey: DOCUMENTS_KEYS.statistics(),
      queryFn: () => lastValueFrom(this.service.readStatistics()),
      staleTime: STALE_TIME,
    });
  }

  /**
   * Other documents with the same content as the given one; documents in
   * the trash are left out.
   */
  async duplicates(document: DocumentDto): Promise<DocumentDto[]> {
    if (!document.contentHash) {
      return [];
    }
    const result = await this.queryClient.fetchQuery(
      this.documents({ contentHash: document.contentHash, $top: 20 })
    );
    return result.data.filter(candidate => candidate.id !== document.id);
  }

  download(id: string): Observable<Blob> {
    return this.service.download(id);
  }

  downloadVersion(id: string, version: number): Observable<Blob> {
    return this.service.downloadVersion(id, version);
  }

  /** Uploads a document; everything is refreshed once it is stored. */
  upload(file: File, payload: CreateDocumentDto) {
    return this.refreshWhenDone(
      this.service.upload(file, createPayload(payload))
    );
  }

  /** Uploads a new version of a document. */
  uploadVersion(id: string, file: File) {
    return this.refreshWhenDone(this.service.uploadVersion(id, file));
  }

  /** Makes the content of a previous version the new current version. */
  restoreVersion() {
    return mutationOptions({
      mutationFn: ({ id, version }: { id: string; version: number }) =>
        lastValueFrom(this.service.restoreVersion(id, version)),
      onSuccess: (document: DocumentDto) => this.replace(document),
    });
  }

  updateDocument() {
    return mutationOptions({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: UpdateDocumentDto;
      }) => lastValueFrom(this.service.update(id, createPayload(payload))),
      onSuccess: (document: DocumentDto) => this.replace(document),
    });
  }

  /**
   * Updates several documents, one command per document. Resolves with the
   * IDs of the documents that could not be updated; fails if none could.
   */
  updateDocuments() {
    return mutationOptions({
      mutationFn: (updates: { id: string; payload: UpdateDocumentDto }[]) =>
        this.each(updates, ({ id, payload }) =>
          lastValueFrom(this.service.update(id, createPayload(payload)))
        ),
      onSettled: () => this.invalidate(),
    });
  }

  /** Moves several documents to the trash, one command per document. */
  deleteDocuments() {
    return mutationOptions({
      mutationFn: (ids: string[]) =>
        this.each(
          ids.map(id => ({ id })),
          ({ id }) => lastValueFrom(this.service.delete(id))
        ),
      onSettled: () => this.invalidate(),
    });
  }

  createFolder() {
    return mutationOptions({
      mutationFn: (payload: CreateDocumentFolderDto) =>
        lastValueFrom(this.service.createFolder(createPayload(payload))),
      onSuccess: () => this.invalidateFolders(),
    });
  }

  updateFolder() {
    return mutationOptions({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: UpdateDocumentFolderDto;
      }) =>
        lastValueFrom(this.service.updateFolder(id, createPayload(payload))),
      onSuccess: () => this.invalidateFolders(),
    });
  }

  /** Deletes a folder; its documents move to the parent, so lists refresh. */
  deleteFolder() {
    return mutationOptions({
      mutationFn: (id: string) => lastValueFrom(this.service.deleteFolder(id)),
      onSuccess: () => this.invalidate(),
    });
  }

  invalidate() {
    return this.queryClient.invalidateQueries({
      queryKey: DOCUMENTS_KEYS.all(),
    });
  }

  /** Shows the changed document at once and refreshes everything else. */
  private replace(document: DocumentDto) {
    this.queryClient.setQueryData(
      DOCUMENTS_KEYS.document(document.id),
      document
    );
    return this.invalidate();
  }

  private invalidateFolders() {
    return this.queryClient.invalidateQueries({
      queryKey: DOCUMENTS_KEYS.folders(),
    });
  }

  private refreshWhenDone(events: Observable<DocumentUploadEvent>) {
    return events.pipe(
      tap(event => {
        if (event.type === 'done') {
          this.invalidate();
        }
      })
    );
  }

  /** Runs the action for all items; resolves with the IDs that failed. */
  private async each<T extends { id: string }>(
    items: T[],
    action: (item: T) => Promise<unknown>
  ): Promise<string[]> {
    const results = await Promise.allSettled(items.map(item => action(item)));
    const failed = results.flatMap((result, i) =>
      result.status === 'rejected' ? [items[i].id] : []
    );
    if (items.length > 0 && failed.length === items.length) {
      throw (results[0] as PromiseRejectedResult).reason;
    }
    return failed;
  }
}
