import { Component, inject, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { DialogImports, DialogRef } from '@eam-js/components/dialog';
import { FileUpload } from '@eam-js/components/file-upload';
import { Icon } from '@eam-js/components/icon';
import { DocumentsRepository } from '@eam-js/documents/data-access';
import { filter } from 'rxjs';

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
  private readonly repository = inject(DocumentsRepository);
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

    this.repository
      .upload(document, { displayName: document.name })
      .pipe(filter(event => event.type === 'done'))
      .subscribe(() => this.dialogRef.close(true));
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
