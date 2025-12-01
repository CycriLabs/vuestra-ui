import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CreateAttachmentDto } from '@eam-js/attachments/api';
import { Button } from '@eam-js/components/button';
import { MatDialogModule, MatDialogRef } from '@eam-js/components/dialog';
import { FileUpload } from '@eam-js/components/file-upload';
import { Icon } from '@eam-js/components/icon';
import { createPayload } from '@eam-js/core/processes';
import { DocumentsApiService } from '@eam-js/documents/data-access';

@Component({
  selector: 'upload-document-dialog',
  imports: [MatDialogModule, Button, Icon, FileUpload],
  template: `
    <div mat-dialog-title>Upload document</div>

    <div mat-dialog-content>
      <eamx-file-upload accept="image/*" (filesChanged)="onFileInput($event)" />
    </div>

    <div mat-dialog-actions>
      <button eamx-button type="button" variant="outline" (click)="onCancel()">
        Cancel
      </button>
      <button eamx-button type="submit" (click)="onCreate()">
        <eamx-icon>add</eamx-icon>
        Upload
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadDocumentDialog {
  private readonly service = inject(DocumentsApiService);
  private readonly dialogRef =
    inject<MatDialogRef<UploadDocumentDialog, boolean>>(MatDialogRef);

  private readonly file = signal<File | null>(null);

  onFileInput(fileList: File[]) {
    if (fileList?.length === 1) {
      this.file.set(fileList[0]);
    }
  }

  onCreate() {
    const document = this.file();
    if (!document) {
      return;
    }

    const data = new FormData();
    data.append('document', document, 'document.jpg');
    data.append(
      'payload',
      JSON.stringify(
        createPayload<CreateAttachmentDto>({
          displayName: document.name,
          mimeType: document.type,
        })
      )
    );

    this.service.upload(data).subscribe(() => this.dialogRef.close(true));
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
