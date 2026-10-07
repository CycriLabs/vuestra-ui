import { inject, Service } from '@angular/core';
import { createPayload } from '@eam-js/backend/api';
import {
  keepPreviousData,
  mutationOptions,
  QueryClient,
  queryOptions,
} from '@eam-js/core/http';
import {
  CreateNotebookDto,
  CreateNoteDto,
  NoteDto,
  NotesFilterDto,
  UpdateNotebookDto,
  UpdateNoteDto,
} from '@eam-js/notes/api';
import { lastValueFrom } from 'rxjs';
import { NOTEBOOKS_KEYS, NotebooksApiService } from './notebooks-api.service';
import { NOTES_KEYS, NotesApiService } from './notes-api.service';

const LIST_STALE_TIME = 30_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isSingleNoteKey(key: readonly unknown[]): boolean {
  return key.length === 2 && typeof key[1] === 'string' && UUID.test(key[1]);
}

/**
 * Server state of the notes app (personal notes, notebooks, versions and
 * assets). The entity notes of other domains use {@link NotesRepository}.
 */
@Service()
export class NotesWorkspaceRepository {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(NotesApiService);
  private readonly notebooksService = inject(NotebooksApiService);

  note(id: string) {
    return queryOptions({
      queryKey: NOTES_KEYS.note(id),
      queryFn: () => lastValueFrom(this.service.readOne(id)),
      staleTime: LIST_STALE_TIME,
    });
  }

  summaries(filter: NotesFilterDto = {}) {
    return queryOptions({
      queryKey: NOTES_KEYS.summaries(filter),
      queryFn: () =>
        lastValueFrom(this.service.readSummaries({ $top: 1000, ...filter })),
      staleTime: LIST_STALE_TIME,
      placeholderData: keepPreviousData,
    });
  }

  recent() {
    return queryOptions({
      queryKey: NOTES_KEYS.recent(),
      queryFn: () => lastValueFrom(this.service.readRecent(30)),
      staleTime: LIST_STALE_TIME,
    });
  }

  tags() {
    return queryOptions({
      queryKey: NOTES_KEYS.tags(),
      queryFn: () => lastValueFrom(this.service.readTags()),
      staleTime: LIST_STALE_TIME,
    });
  }

  backlinks(id: string) {
    return queryOptions({
      queryKey: NOTES_KEYS.backlinks(id),
      queryFn: () => lastValueFrom(this.service.readBacklinks(id)),
    });
  }

  versions(id: string) {
    return queryOptions({
      queryKey: NOTES_KEYS.versions(id),
      queryFn: () => lastValueFrom(this.service.readVersions(id)),
    });
  }

  version(id: string, versionId: string) {
    return queryOptions({
      queryKey: NOTES_KEYS.version(id, versionId),
      queryFn: () => lastValueFrom(this.service.readVersion(id, versionId)),
      staleTime: Infinity,
    });
  }

  notebooks() {
    return queryOptions({
      queryKey: NOTEBOOKS_KEYS.all(),
      queryFn: () => lastValueFrom(this.notebooksService.read()),
      staleTime: LIST_STALE_TIME,
    });
  }

  /**
   * Object URL of an asset. Assets are immutable, so they're cached for the
   * whole session.
   */
  assetUrl(assetId: string) {
    return queryOptions({
      queryKey: NOTES_KEYS.asset(assetId),
      queryFn: async () =>
        URL.createObjectURL(
          await lastValueFrom(this.service.downloadAsset(assetId))
        ),
      staleTime: Infinity,
      gcTime: Infinity,
    });
  }

  /** Raw bytes of an asset, e.g. for PDF rendering and export. */
  async assetBytes(assetId: string): Promise<Uint8Array> {
    const url = await this.queryClient.fetchQuery(this.assetUrl(assetId));
    return new Uint8Array(await (await fetch(url)).arrayBuffer());
  }

  createNote() {
    return mutationOptions({
      mutationFn: (payload: CreateNoteDto) =>
        lastValueFrom(this.service.create(createPayload(payload))),
      onSuccess: note => {
        this.queryClient.setQueryData(NOTES_KEYS.note(note.id), note);
        return this.invalidateLists();
      },
    });
  }

  /**
   * Updates a note. Lists are only marked stale so that frequent autosaves
   * don't cause refetches of everything on screen.
   */
  updateNote() {
    return mutationOptions({
      mutationFn: ({ id, payload }: { id: string; payload: UpdateNoteDto }) =>
        lastValueFrom(this.service.update(id, createPayload(payload))),
      onSuccess: note => this.applyNote(note, false),
    });
  }

  /** Like {@link updateNote}, but visible lists refresh immediately. */
  changeNote() {
    return mutationOptions({
      mutationFn: ({ id, payload }: { id: string; payload: UpdateNoteDto }) =>
        lastValueFrom(this.service.update(id, createPayload(payload))),
      onSuccess: note => this.applyNote(note, true),
    });
  }

  deleteNote() {
    return mutationOptions({
      mutationFn: (id: string) => lastValueFrom(this.service.delete(id)),
      onSuccess: () => this.invalidateLists(),
    });
  }

  visit() {
    return mutationOptions({
      mutationFn: (id: string) => lastValueFrom(this.service.visit(id)),
      onSuccess: () =>
        this.queryClient.invalidateQueries({
          queryKey: NOTES_KEYS.recent(),
          refetchType: 'none',
        }),
    });
  }

  createVersion() {
    return mutationOptions({
      mutationFn: ({ id, label }: { id: string; label: string | null }) =>
        lastValueFrom(this.service.createVersion(id, createPayload({ label }))),
      onSuccess: (_, { id }) =>
        this.queryClient.invalidateQueries({
          queryKey: NOTES_KEYS.versions(id),
        }),
    });
  }

  restoreVersion() {
    return mutationOptions({
      mutationFn: ({ id, versionId }: { id: string; versionId: string }) =>
        lastValueFrom(this.service.restoreVersion(id, versionId)),
      onSuccess: note => {
        this.applyNote(note, true);
        return this.queryClient.invalidateQueries({
          queryKey: NOTES_KEYS.versions(note.id),
        });
      },
    });
  }

  uploadAsset() {
    return mutationOptions({
      mutationFn: ({
        noteId,
        file,
        fileName,
      }: {
        noteId: string;
        file: Blob;
        fileName: string;
      }) => lastValueFrom(this.service.uploadAsset(noteId, file, fileName)),
      onSuccess: (asset, { file }) =>
        // seed the cache so the uploaded file is shown without downloading it
        this.queryClient.setQueryData(
          NOTES_KEYS.asset(asset.id),
          URL.createObjectURL(file)
        ),
    });
  }

  createNotebook() {
    return mutationOptions({
      mutationFn: (payload: CreateNotebookDto) =>
        lastValueFrom(this.notebooksService.create(createPayload(payload))),
      onSuccess: () => this.invalidateNotebooks(),
    });
  }

  updateNotebook() {
    return mutationOptions({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: UpdateNotebookDto;
      }) =>
        lastValueFrom(this.notebooksService.update(id, createPayload(payload))),
      onSuccess: () => this.invalidateNotebooks(),
    });
  }

  deleteNotebook() {
    return mutationOptions({
      mutationFn: (id: string) =>
        lastValueFrom(this.notebooksService.delete(id)),
      onSuccess: () =>
        Promise.all([this.invalidateNotebooks(), this.invalidateLists()]),
    });
  }

  private applyNote(note: NoteDto, refetchLists: boolean) {
    this.queryClient.setQueryData(NOTES_KEYS.note(note.id), note);
    return Promise.all([
      this.queryClient.invalidateQueries({
        queryKey: NOTES_KEYS.all(),
        refetchType: refetchLists ? 'active' : 'none',
        predicate: query => query.queryKey[1] !== note.id,
      }),
      this.queryClient.invalidateQueries({
        queryKey: NOTEBOOKS_KEYS.all(),
        refetchType: refetchLists ? 'active' : 'none',
      }),
    ]);
  }

  private invalidateLists() {
    return Promise.all([
      this.queryClient.invalidateQueries({
        queryKey: NOTES_KEYS.all(),
        // single notes didn't change, everything else (lists, tags…) might have
        predicate: query => !isSingleNoteKey(query.queryKey),
      }),
      this.invalidateNotebooks(),
    ]);
  }

  private invalidateNotebooks() {
    return this.queryClient.invalidateQueries({
      queryKey: NOTEBOOKS_KEYS.all(),
    });
  }
}
