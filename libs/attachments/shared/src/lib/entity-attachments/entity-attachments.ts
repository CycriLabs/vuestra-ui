import { Component, computed, inject, input } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { ToastService } from '@eam-js/components/toast';
import {
  injectMutation,
  injectQuery,
  QueryClient,
  QueryKey,
} from '@eam-js/core/http';
import { provideI18nFeatureScope, TranslocoDirective } from '@eam-js/core/i18n';
import { truthy } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import { toApiError } from '../api-error';
import {
  AttachmentList,
  AttachmentListItem,
} from '../attachment-list/attachment-list';
import {
  AttachmentLoader,
  ViewableAttachment,
} from '../attachment-viewer/attachment-viewer';
import {
  AttachmentViewerDialog,
  AttachmentViewerDialogData,
} from '../attachment-viewer/attachment-viewer-dialog';
import {
  UploadAttachmentsDialog,
  UploadAttachmentsResult,
} from '../upload-attachments-dialog/upload-attachments-dialog';

/** Reads and changes the attachments of one entity for {@link EntityAttachments}. */
export interface AttachmentsAdapter {
  /** Caches the attachments, invalidated after uploading and removing. */
  readonly queryKey: QueryKey;
  list(): Observable<AttachmentListItem[]>;
  upload(file: File, displayName?: string): Observable<unknown>;
  download: AttachmentLoader;
  remove(attachment: AttachmentListItem): Observable<unknown>;
}

/**
 * Lists the attachments of an entity and allows to upload, open, download and
 * remove them. Reading and changing them is left to the adapter.
 *
 * @example
 * <entity-attachments [adapter]="adapter()" />
 */
@Component({
  selector: 'entity-attachments',
  imports: [TranslocoDirective, AttachmentList, Button, Icon],
  template: `
    <div *transloco="let t; prefix: 'attachments'" class="flex flex-col gap-3">
      @if (attachments().length !== 0) {
        <div class="flex justify-end">
          <button
            size="sm"
            variant="outline"
            vx-button
            [disabled]="uploadMutation.isPending()"
            (click)="add()"
          >
            <vx-icon>add</vx-icon>
            {{ t('add') }}
          </button>
        </div>
      }

      <attachment-list
        [attachments]="attachments()"
        [error]="error()"
        [loading]="query.isPending()"
        (add)="add()"
        (download)="download($event)"
        (open)="open($event)"
        (remove)="remove($event)"
      />
    </div>
  `,
  providers: [
    provideI18nFeatureScope(
      'attachments',
      lang => import(`../../i18n/${lang}.json`)
    ),
  ],
})
export class EntityAttachments {
  readonly adapter = input.required<AttachmentsAdapter>();

  private readonly queryClient = inject(QueryClient);
  private readonly dialog = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);

  protected readonly query = injectQuery(() => {
    const adapter = this.adapter();
    return {
      queryKey: adapter.queryKey,
      queryFn: () => lastValueFrom(adapter.list()),
    };
  });
  protected readonly attachments = computed(() => this.query.data() ?? []);
  protected readonly error = computed(() => toApiError(this.query.error()));

  protected readonly uploadMutation = injectMutation(() => {
    const adapter = this.adapter();
    return {
      mutationFn: ({ files, displayName }: UploadAttachmentsResult) =>
        Promise.all(
          files.map(file => lastValueFrom(adapter.upload(file, displayName)))
        ),
      onSuccess: () =>
        this.toastService.success({ message: 'attachments.notify.uploaded' }),
      onError: (error: Error) =>
        this.toastService.error({
          title: 'attachments.notify.upload-failed',
          message: error.message,
        }),
      // some files may have been uploaded even if others failed
      onSettled: () => this.invalidate(adapter),
    };
  });

  protected readonly removeMutation = injectMutation(() => {
    const adapter = this.adapter();
    return {
      mutationFn: (attachment: AttachmentListItem) =>
        lastValueFrom(adapter.remove(attachment)),
      onSuccess: () => {
        this.toastService.success({ message: 'attachments.notify.removed' });
        return this.invalidate(adapter);
      },
      onError: (error: Error) =>
        this.toastService.error({
          title: 'attachments.notify.remove-failed',
          message: error.message,
        }),
    };
  });

  add() {
    this.dialog
      .open<UploadAttachmentsResult | null>(UploadAttachmentsDialog, {
        width: '560px',
        maxWidth: '96vw',
      })
      .closed.pipe(truthy())
      .subscribe(result => this.uploadMutation.mutate(result));
  }

  open(attachment: ViewableAttachment) {
    this.dialog.open<void, AttachmentViewerDialogData>(AttachmentViewerDialog, {
      data: { attachment, loader: this.adapter().download },
      width: '960px',
      maxWidth: '96vw',
    });
  }

  download(attachment: ViewableAttachment) {
    this.adapter()
      .download(attachment)
      .subscribe({
        next: blob =>
          save(blob, attachment.originalName || attachment.displayName),
        error: (error: Error) =>
          this.toastService.error({
            title: 'attachments.notify.download-failed',
            message: error.message,
          }),
      });
  }

  remove(attachment: AttachmentListItem) {
    this.confirmationService
      .open({
        title: 'attachments.remove-dialog.title',
        message: 'attachments.remove-dialog.message',
        params: { name: attachment.displayName },
      })
      .pipe(truthy())
      .subscribe(() => this.removeMutation.mutate(attachment));
  }

  private invalidate(adapter: AttachmentsAdapter) {
    return this.queryClient.invalidateQueries({ queryKey: adapter.queryKey });
  }
}

function save(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
