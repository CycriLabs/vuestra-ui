import { Component, inject, signal } from '@angular/core';
import { CreateAttachmentDto } from '@eam-js/attachments/api';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import { DialogImports, DialogRef } from '@eam-js/components/dialog';
import { FileUpload } from '@eam-js/components/file-upload';
import { Icon } from '@eam-js/components/icon';
import { DocumentsApiService } from '@eam-js/documents/data-access';

@Component({
  selector: 'upload-document-dialog',
  imports: [Button, DialogImports, Icon, FileUpload],
  template: `
    <div icon="upload_file" vx-dialog-title>Upload document</div>

    <div vx-dialog-content>
      <vx-file-upload (filesChanged)="onFileInput($event)" />
    </div>

    <div vx-dialog-actions>
      <button type="button" variant="outline" vx-button (click)="onCancel()">
        Cancel
      </button>
      <button type="submit" vx-button (click)="onCreate()">
        <vx-icon>add</vx-icon>
        Upload
      </button>
    </div>
  `,
})
export class UploadDocumentDialog {
  private readonly service = inject(DocumentsApiService);
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);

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
    data.append('document', document, document.name);
    data.append(
      'payload',
      JSON.stringify(
        createPayload<CreateAttachmentDto>({
          displayName: document.name,
          mimeType: document.type || 'application/octet-stream',
          originalName: document.name,
        })
      )
    );

    this.service.upload(data).subscribe(() => this.dialogRef.close(true));
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
