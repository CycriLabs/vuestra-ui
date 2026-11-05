import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import {
  provideI18nFeatureScope,
  TranslocoDirective,
} from '@vuestra/core/i18n';
import { fileIcon } from '../attachment-file';
import {
  AttachmentLoader,
  AttachmentViewer,
  ViewableAttachment,
} from './attachment-viewer';

/** The data {@link AttachmentViewerDialog} is opened with. */
export interface AttachmentViewerDialogData {
  attachment: ViewableAttachment;
  loader: AttachmentLoader;
}

/**
 * Shows an attachment in a dialog, see {@link AttachmentViewer}.
 *
 * @example
 * dialog.open<void, AttachmentViewerDialogData>(AttachmentViewerDialog, {
 *   data: { attachment, loader: a => api.download(a.id) },
 * });
 */
@Component({
  selector: 'attachment-viewer-dialog',
  imports: [TranslocoDirective, AttachmentViewer, Button, DialogImports],
  template: `
    <ng-container *transloco="let t; prefix: 'attachments.viewer'">
      <div vx-dialog-title [icon]="icon">
        {{ data.attachment.displayName }}
      </div>

      <div vx-dialog-content>
        <attachment-viewer
          [attachment]="data.attachment"
          [loader]="data.loader"
        />
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close()"
        >
          {{ t('close') }}
        </button>
      </div>
    </ng-container>
  `,
  providers: [
    provideI18nFeatureScope(
      'attachments',
      lang => import(`../../i18n/${lang}.json`)
    ),
  ],
})
export class AttachmentViewerDialog {
  protected readonly dialogRef = inject<DialogRef<void>>(DialogRef);
  protected readonly data = inject<AttachmentViewerDialogData>(DIALOG_DATA);

  protected readonly icon = fileIcon(this.data.attachment.mimeType);
}
