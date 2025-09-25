import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { FileUpload } from '@eam-js/components/file-upload';
import { DocumentsApiService } from '@eam-js/documents/data-access';

@Component({
  imports: [MatDialogModule, MatButtonModule, MatIcon, FileUpload],
  template: `
    <div mat-dialog-title>Upload document</div>

    <div mat-dialog-content>
      <eamx-file-upload accept="image/*" (filesChanged)="onFileInput($event)" />
    </div>

    <div mat-dialog-actions>
      <button mat-stroked-button type="button" (click)="onCancel()">
        Cancel
      </button>
      <button mat-raised-button type="submit" (click)="onCreate()">
        <mat-icon>add</mat-icon>
        Upload
      </button>
    </div>
  `,
  selector: 'upload-document-dialog',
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

    this.service.upload(data).subscribe(() => this.dialogRef.close(true));
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
