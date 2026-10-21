import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { DialogImports, DialogRef } from '@eam-js/components/dialog';
import { FormFieldImports } from '@eam-js/components/form-field';
import { FileUpload } from '@eam-js/components/file-upload';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { provideI18nFeatureScope, TranslocoDirective } from '@eam-js/core/i18n';

/** The files selected in {@link UploadAttachmentsDialog}. */
export interface UploadAttachmentsResult {
  files: File[];
  /** Only set for a single file, if a display name was entered. */
  displayName?: string;
}

/**
 * Selects files to attach; uploading them is left to the caller, which gets
 * an {@link UploadAttachmentsResult} or `null` when cancelled.
 *
 * @example
 * dialog
 *   .open<UploadAttachmentsResult | null>(UploadAttachmentsDialog)
 *   .closed.subscribe(result => result && upload(result));
 */
@Component({
  selector: 'upload-attachments-dialog',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    Button,
    DialogImports,
    FileUpload,
    FormFieldImports,
    Icon,
    Input,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'attachments.upload-dialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="upload_file" vx-dialog-title>{{ t('title') }}</div>

      <div class="flex flex-col gap-2" vx-dialog-content>
        <vx-file-upload [multiple]="true" (filesChanged)="files.set($event)" />

        @if (single()) {
          <vx-form-field>
            <label for="displayName" vxLabel>{{ t('display-name') }}</label>
            <input
              id="displayName"
              type="text"
              vxInput
              [formField]="form.displayName"
              [placeholder]="files()[0].name"
            />
            <vx-hint>{{ t('display-name-hint') }}</vx-hint>
          </vx-form-field>
        }
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button type="submit" vx-button [disabled]="files().length === 0">
          <vx-icon>upload</vx-icon>
          {{ t('upload') }}
        </button>
      </div>
    </form>
  `,
  providers: [
    provideI18nFeatureScope(
      'attachments',
      lang => import(`../../i18n/${lang}.json`)
    ),
  ],
})
export class UploadAttachmentsDialog {
  protected readonly dialogRef =
    inject<DialogRef<UploadAttachmentsResult | null>>(DialogRef);

  protected readonly files = signal<File[]>([]);
  protected readonly single = computed(() => this.files().length === 1);

  protected readonly form = form(signal({ displayName: '' }), {
    submission: {
      action: async f => {
        const files = this.files();
        if (files.length === 0) {
          return;
        }

        const displayName = f().value().displayName.trim();
        this.dialogRef.close(
          this.single() && displayName ? { files, displayName } : { files }
        );
      },
    },
  });
}
