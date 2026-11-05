import { Component, inject, signal } from '@angular/core';
import { fileSize } from '@vuestra/attachments/shared';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FileUpload } from '@vuestra/components/file-upload';
import { Icon } from '@vuestra/components/icon';
import { Progress } from '@vuestra/components/progress';
import { ApiError } from '@vuestra/core/http';
import { translateSignal, TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentDto } from '@vuestra/documents/api';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { lastValueFrom, tap } from 'rxjs';
import { MAX_FILE_SIZE, percentage } from '../model/upload-entry';

export interface UploadVersionDialogData {
  document: DocumentDto;
}

/**
 * Uploads a file as the new current version of a document; the previous
 * content stays available in its history. Closes with the updated document.
 */
@Component({
  selector: 'upload-version-dialog',
  imports: [
    TranslocoDirective,
    Button,
    DialogImports,
    FileUpload,
    Icon,
    Progress,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents.upload-version'">
      <div icon="difference" vx-dialog-title>{{ t('title') }}</div>

      <div class="flex flex-col gap-3" vx-dialog-content>
        <p class="text-sm">
          {{
            t('current', {
              name: data.document.displayName,
              version: data.document.version,
              size: size(data.document.size),
            })
          }}
        </p>

        @if (progress() === null) {
          <vx-file-upload (valueChange)="file.set($event[0] ?? null)" />
        } @else {
          <vx-progress
            [label]="t('progress', { name: file()?.name })"
            [percentage]="progress() ?? 0"
          />
        }

        @if (error()) {
          <p class="text-destructive text-sm" role="alert">{{ error() }}</p>
        }
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="progress() !== null"
          (click)="dialogRef.close()"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="button"
          vx-button
          [disabled]="!file() || progress() !== null"
          (click)="upload()"
        >
          <vx-icon>upload</vx-icon>
          {{ t('upload') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class UploadVersionDialog {
  protected readonly data = inject<UploadVersionDialogData>(DIALOG_DATA);
  protected readonly dialogRef = inject<DialogRef<DocumentDto>>(DialogRef);
  private readonly repository = inject(DocumentsRepository);

  protected readonly file = signal<File | null>(null);
  /** Percentage sent; `null` until the upload starts. */
  protected readonly progress = signal<number | null>(null);
  protected readonly error = signal<string | null>(null);
  private readonly tooLarge = translateSignal('upload.too-large');

  protected size(bytes: number) {
    return fileSize(bytes);
  }

  protected async upload() {
    const file = this.file();
    if (!file) {
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      this.error.set(this.tooLarge());
      return;
    }
    this.error.set(null);
    this.progress.set(0);
    try {
      const event = await lastValueFrom(
        this.repository.uploadVersion(this.data.document.id, file).pipe(
          tap(event => {
            if (event.type === 'progress') {
              this.progress.set(percentage(event.loaded, event.total));
            }
          })
        )
      );
      if (event.type === 'done') {
        this.dialogRef.close(event.document);
      }
    } catch (error) {
      this.progress.set(null);
      this.error.set(error instanceof ApiError ? error.message : String(error));
    }
  }
}
