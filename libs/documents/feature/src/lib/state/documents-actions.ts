import { ComponentType } from '@angular/cdk/portal';
import { computed, inject, Injectable, Injector } from '@angular/core';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectMutation } from '@vuestra/core/http';
import { saveFile } from '@vuestra/attachments/shared';
import {
  DocumentDto,
  DocumentVersionDto,
  UpdateDocumentDto,
} from '@vuestra/documents/api';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { filter, firstValueFrom, Observable } from 'rxjs';
import { canTransition } from '../model/document-meta';
import {
  FolderPickerData,
  FolderPickerDialog,
  FolderPickerResult,
} from '../shared/folder-picker-dialog';
import { TagsDialog, TagsDialogData } from '../shared/tags-dialog';
import {
  UploadDocumentDialog,
  UploadDocumentDialogData,
  UploadVersionDialog,
  UploadVersionDialogData,
} from '../upload-document-dialog';
import { documentsParams, UNFILED } from '../model/documents-params';

const I18N = 'documents.notifications';

/**
 * Actions on one or more documents, used by the list and the details. Every
 * action sends one command per document and reports the outcome as a toast.
 */
@Injectable()
export class DocumentsActions {
  private readonly injector = inject(Injector);
  private readonly repository = inject(DocumentsRepository);
  private readonly dialog = inject(Dialog);
  private readonly confirmation = inject(ConfirmationService);
  private readonly toast = inject(ToastService);
  private readonly params = documentsParams();

  private readonly updateMutation = injectMutation(() =>
    this.repository.updateDocuments()
  );
  private readonly deleteMutation = injectMutation(() =>
    this.repository.deleteDocuments()
  );
  private readonly saveMutation = injectMutation(() =>
    this.repository.updateDocument()
  );
  private readonly restoreVersionMutation = injectMutation(() =>
    this.repository.restoreVersion()
  );

  readonly pending = computed(
    () =>
      this.updateMutation.isPending() ||
      this.deleteMutation.isPending() ||
      this.saveMutation.isPending() ||
      this.restoreVersionMutation.isPending()
  );

  /**
   * Uploads files as documents into the shown folder; without files, they
   * are chosen in the dialog.
   */
  upload(files?: File[]) {
    const folder = this.params.folder();
    this.dialog
      .open<number, UploadDocumentDialogData>(UploadDocumentDialog, {
        data: { files, folderId: folder !== UNFILED ? folder : null },
        injector: this.injector,
      })
      .closed.pipe(filter(count => !!count))
      .subscribe(count =>
        this.toast.success({
          message: `${I18N}.uploaded`,
          params: { count },
        })
      );
  }

  /** Uploads a new version of the document; resolves with the result. */
  uploadVersion(document: DocumentDto): Promise<DocumentDto | undefined> {
    return this.open<DocumentDto, UploadVersionDialogData>(
      UploadVersionDialog,
      { document }
    ).then(result => {
      if (result) {
        this.toast.success({
          message: `${I18N}.version-uploaded`,
          params: { version: result.version },
        });
      }
      return result;
    });
  }

  /** Saves the current version of the document as a file. */
  download(document: DocumentDto) {
    this.save(this.repository.download(document.id), document.originalName);
  }

  /** Saves a previous version of the document as a file. */
  downloadVersion(document: DocumentDto, version: DocumentVersionDto) {
    this.save(
      this.repository.downloadVersion(document.id, version.version),
      version.originalName
    );
  }

  /**
   * Makes the content of a previous version the new current version, after a
   * confirmation; resolves with the result.
   */
  async restoreVersion(
    document: DocumentDto,
    { version }: DocumentVersionDto
  ): Promise<DocumentDto | undefined> {
    const confirmed = await firstValueFrom(
      this.confirmation.open({
        title: 'documents.details.versions.restore-title',
        message: 'documents.details.versions.restore-message',
        params: { version },
      }),
      { defaultValue: false }
    );
    if (!confirmed) {
      return undefined;
    }
    try {
      const result = await this.restoreVersionMutation.mutateAsync({
        id: document.id,
        version,
      });
      this.toast.success({
        message: `${I18N}.version-restored`,
        params: { version, current: result.version },
      });
      return result;
    } catch (error) {
      this.fail(error, 'version-restore-failed');
      return undefined;
    }
  }

  /** Changes the metadata of a document; resolves with the result. */
  async edit(
    document: DocumentDto,
    payload: UpdateDocumentDto
  ): Promise<DocumentDto | undefined> {
    try {
      const result = await this.saveMutation.mutateAsync({
        id: document.id,
        payload,
      });
      this.toast.success({ message: `${I18N}.saved` });
      return result;
    } catch (error) {
      this.fail(error);
      return undefined;
    }
  }

  /**
   * Changes the status of the documents that allow it; the others are left
   * as they are.
   */
  setStatus(documents: DocumentDto[], status: AttachmentStatus) {
    const eligible = documents.filter(document =>
      canTransition(document.status, status)
    );
    return this.update(
      eligible.map(document => ({ id: document.id, payload: { status } })),
      `status-${status.toLowerCase()}`,
      documents.length - eligible.length
    );
  }

  /** Takes the documents out of the trash. */
  restore(documents: DocumentDto[]) {
    return this.setStatus(documents, AttachmentStatus.RECOVERED);
  }

  /** Asks for a folder and moves the documents there. */
  async move(documents: DocumentDto[]): Promise<boolean> {
    const folders = new Set(documents.map(document => document.folderId));
    const result = await this.open<FolderPickerResult, FolderPickerData>(
      FolderPickerDialog,
      {
        title: 'bulk.move-title',
        current: folders.size === 1 ? [...folders][0] : null,
      }
    );
    if (!result) {
      return false;
    }
    return this.moveTo(
      documents.map(document => document.id),
      result.folderId
    );
  }

  /** Moves the documents into the folder; `null` for the top level. */
  moveTo(ids: string[], folderId: string | null) {
    const payload: UpdateDocumentDto = folderId
      ? { folderId }
      : { clearFolder: true };
    return this.update(
      ids.map(id => ({ id, payload })),
      'moved'
    );
  }

  /** Asks for tags and adds them to the documents. */
  async addTags(documents: DocumentDto[]): Promise<boolean> {
    const tags = await this.open<string[], TagsDialogData>(TagsDialog, {
      count: documents.length,
    });
    if (!tags) {
      return false;
    }
    return this.update(
      documents.map(document => ({
        id: document.id,
        payload: { tags: [...new Set([...document.tags, ...tags])] },
      })),
      'tagged'
    );
  }

  /** Moves the documents to the trash after a confirmation. */
  async delete(documents: DocumentDto[]): Promise<boolean> {
    const confirmed = await firstValueFrom(
      this.confirmation
        .open({
          title: 'documents.bulk.delete-title',
          message: 'documents.bulk.delete-message',
          params: { count: documents.length },
        })
        .pipe(truthy()),
      { defaultValue: false }
    );
    if (!confirmed) {
      return false;
    }
    try {
      const failed = await this.deleteMutation.mutateAsync(
        documents.map(document => document.id)
      );
      this.report('deleted', documents.length - failed.length, failed.length);
      return true;
    } catch (error) {
      this.fail(error);
      return false;
    }
  }

  /** Resolves with whether the documents were updated. */
  private async update(
    updates: { id: string; payload: UpdateDocumentDto }[],
    notification: string,
    skipped = 0
  ): Promise<boolean> {
    if (updates.length === 0) {
      this.toast.warning({ message: `${I18N}.nothing-to-change` });
      return false;
    }
    try {
      const failed = await this.updateMutation.mutateAsync(updates);
      this.report(
        notification,
        updates.length - failed.length,
        failed.length + skipped
      );
      return true;
    } catch (error) {
      this.fail(error);
      return false;
    }
  }

  private report(notification: string, done: number, skipped: number) {
    this.toast.success({
      message: `${I18N}.${notification}`,
      params: { count: done },
    });
    if (skipped > 0) {
      this.toast.warning({
        message: `${I18N}.skipped`,
        params: { count: skipped },
      });
    }
  }

  private fail(error: unknown, title = 'failed') {
    this.toast.error({
      title: `${I18N}.${title}`,
      message: error instanceof ApiError ? error.message : String(error),
    });
  }

  private save(blob: Observable<Blob>, fileName: string) {
    blob.subscribe({
      next: content => saveFile(content, fileName),
      error: (error: unknown) =>
        this.toast.error({
          title: `${I18N}.download-failed`,
          message: error instanceof ApiError ? error.message : String(error),
        }),
    });
  }

  private open<R, D>(
    component: ComponentType<unknown>,
    data: D
  ): Promise<R | undefined> {
    return firstValueFrom(
      this.dialog.open<R, D, unknown>(component, {
        data,
        injector: this.injector,
        width: '480px',
      }).closed,
      { defaultValue: undefined }
    );
  }
}
