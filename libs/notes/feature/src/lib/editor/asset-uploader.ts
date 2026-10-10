import { inject, Service, signal } from '@angular/core';
import { ToastService } from '@eam-js/components/toast';
import { injectMutation, QueryClient } from '@eam-js/core/http';
import { NoteAssetDto } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { NoteEditorStore } from './note-editor-store';

/** Must match the backend limit. */
export const MAX_ASSET_SIZE = 100 * 1024 * 1024;

/**
 * Uploads files (images, PDFs, recordings) as assets of the open note.
 */
@Service({ autoProvided: false })
export class AssetUploader {
  private readonly store = inject(NoteEditorStore);
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly queryClient = inject(QueryClient);
  private readonly toast = inject(ToastService);
  private readonly uploadMutation = injectMutation(() =>
    this.repository.uploadAsset()
  );

  /** Number of uploads in progress. */
  readonly pending = signal(0);

  async upload(file: Blob, fileName: string): Promise<NoteAssetDto | null> {
    const noteId = this.store.id();
    if (!noteId) {
      return null;
    }
    if (file.size > MAX_ASSET_SIZE) {
      this.toast.error({
        message: 'notesApp.upload.too-large',
        params: { name: fileName },
      });
      return null;
    }
    this.pending.update(n => n + 1);
    try {
      return await this.uploadMutation.mutateAsync({ noteId, file, fileName });
    } catch {
      this.toast.error({
        message: 'notesApp.upload.failed',
        params: { name: fileName },
      });
      return null;
    } finally {
      this.pending.update(n => n - 1);
    }
  }

  /** Object URL of an asset (cached for the session). */
  url(assetId: string): Promise<string> {
    return this.queryClient.fetchQuery(this.repository.assetUrl(assetId));
  }

  bytes(assetId: string): Promise<Uint8Array> {
    return this.repository.assetBytes(assetId);
  }
}
