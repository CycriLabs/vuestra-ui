import { TagInput } from '@vuestra/components/tag-input';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FileUpload } from '@vuestra/components/file-upload';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { ApiError, injectQuery } from '@vuestra/core/http';
import {
  translateObjectSignal,
  translateSignal,
  TranslocoDirective,
} from '@vuestra/core/i18n';
import {
  CreateDocumentDto,
  DOCUMENT_TYPES,
  DocumentType,
} from '@vuestra/documents/api';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { from, lastValueFrom, mergeMap, tap } from 'rxjs';
import { UNFILED } from '../model/documents-params';
import { folderOptions } from '../model/folder-tree';
import {
  MAX_FILE_SIZE,
  percentage,
  UploadEntry,
  uploadEntry,
} from '../model/upload-entry';
import { normalizeTag, TAG_SEPARATORS } from '../model/document-meta';
import { UploadEntryList } from './upload-entry-list';

export interface UploadDocumentDialogData {
  /** Files to upload, e.g. dropped on the list. */
  files?: File[];
  /** Folder the documents are uploaded to; `null` for the top level. */
  folderId?: string | null;
}

/** Files uploaded at the same time. */
const CONCURRENCY = 2;

/**
 * Uploads one or more files as documents, all with the same folder, type
 * and tags. Shows the progress per file and warns about files that are
 * already stored. Closes with the number of uploaded documents.
 */
@Component({
  selector: 'upload-document-dialog',
  imports: [
    TranslocoDirective,
    Button,
    DialogImports,
    TagInput,
    FileUpload,
    FormFieldImports,
    Icon,
    Input,
    Select,
    UploadEntryList,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents.upload'">
      <div icon="upload_file" vx-dialog-title>{{ t('title') }}</div>

      <div class="flex flex-col gap-4" vx-dialog-content>
        @if (!started()) {
          @if (!data.files?.length) {
            <vx-file-upload
              [multiple]="true"
              (valueChange)="onFilesChanged($event)"
            />
          }

          <div class="grid gap-3 sm:grid-cols-2">
            <vx-form-field>
              <label for="upload-folder" vxLabel>{{ t('folder') }}</label>
              <vx-select
                bindLabel="label"
                bindValue="value"
                id="upload-folder"
                [clearable]="false"
                [items]="folderOptions()"
                [value]="folder()"
                (valueChange)="folder.set($any($event) ?? unfiled)"
              />
            </vx-form-field>

            <vx-form-field>
              <label for="upload-type" vxLabel>{{ t('type') }}</label>
              <vx-select
                bindLabel="label"
                bindValue="value"
                id="upload-type"
                [items]="typeOptions()"
                [placeholder]="t('no-type')"
                [value]="documentType()"
                (valueChange)="documentType.set($any($event))"
              />
            </vx-form-field>

            @if (entries().length === 1) {
              <vx-form-field class="sm:col-span-2">
                <label for="upload-name" vxLabel>{{ t('name') }}</label>
                <input
                  id="upload-name"
                  type="text"
                  vxInput
                  [placeholder]="entries()[0].file.name"
                  [value]="displayName()"
                  (input)="displayName.set($any($event.target).value)"
                />
              </vx-form-field>
            }

            <vx-form-field class="sm:col-span-2">
              <label for="upload-tags" vxLabel>{{ t('tags') }}</label>
              <vx-tag-input
                id="upload-tags"
                prefix="#"
                [normalize]="normalizeTag"
                [separators]="tagSeparators"
                [suggestions]="tagSuggestions()"
                [(value)]="tags"
              />
            </vx-form-field>
          </div>
        }

        @if (started() || data.files?.length) {
          <upload-entry-list
            [entries]="entries()"
            [removable]="!started()"
            (removed)="remove($event)"
          />
        }
      </div>

      <div align="end" vx-dialog-actions>
        @if (finished()) {
          <button type="button" vx-button (click)="close()">
            {{ t('done') }}
          </button>
        } @else {
          <button
            type="button"
            variant="outline"
            vx-button
            [disabled]="started()"
            (click)="dialogRef.close(0)"
          >
            {{ t('cancel') }}
          </button>
          <button
            type="button"
            vx-button
            [disabled]="entries().length === 0 || started()"
            (click)="start()"
          >
            <vx-icon>upload</vx-icon>
            {{ t('upload', { count: entries().length }) }}
          </button>
        }
      </div>
    </ng-container>
  `,
})
export class UploadDocumentDialog {
  protected readonly data =
    inject<UploadDocumentDialogData | null>(DIALOG_DATA, { optional: true }) ??
    {};
  protected readonly dialogRef = inject<DialogRef<number>>(DialogRef);
  private readonly repository = inject(DocumentsRepository);

  protected readonly unfiled = UNFILED;

  protected readonly entries = signal<UploadEntry[]>(
    (this.data.files ?? []).map(file => uploadEntry(file))
  );
  protected readonly folder = signal(this.data.folderId ?? UNFILED);
  protected readonly documentType = signal<DocumentType | null>(null);
  protected readonly displayName = signal('');
  protected readonly tags = signal<string[]>([]);

  protected readonly started = signal(false);
  protected readonly finished = computed(
    () =>
      this.started() &&
      this.entries().every(
        entry => entry.state === 'done' || entry.state === 'failed'
      )
  );

  private readonly tagsInput = viewChild(TagInput);
  protected readonly normalizeTag = normalizeTag;
  protected readonly tagSeparators = TAG_SEPARATORS;

  private readonly foldersQuery = injectQuery(() => this.repository.folders());
  private readonly tagsQuery = injectQuery(() => this.repository.tags());
  private readonly typeLabels = translateObjectSignal('types');
  private readonly topLevel = translateSignal('folders.top-level');
  private readonly tooLarge = translateSignal('upload.too-large');

  protected readonly folderOptions = computed(() => {
    const folders = this.foldersQuery.data()?.data ?? [];
    return [
      { value: UNFILED, label: this.topLevel() },
      ...folderOptions(folders),
    ];
  });
  protected readonly typeOptions = computed(() =>
    DOCUMENT_TYPES.map(type => ({
      value: type,
      label: this.typeLabels()[type] ?? type,
    }))
  );
  protected readonly tagSuggestions = computed(
    () => this.tagsQuery.data()?.data.map(tag => tag.name) ?? []
  );

  protected onFilesChanged(files: File[]) {
    this.entries.set(files.map(file => uploadEntry(file)));
  }

  protected remove(entry: UploadEntry) {
    this.entries.update(entries => entries.filter(e => e.id !== entry.id));
  }

  /** Uploads all files, {@link CONCURRENCY} at a time. */
  protected async start() {
    // a tag still being typed is added
    this.tagsInput()?.commit();
    const payload = this.payload();
    this.started.set(true);
    await lastValueFrom(
      from(this.entries()).pipe(
        mergeMap(entry => this.upload(entry, payload), CONCURRENCY)
      ),
      { defaultValue: undefined }
    );
  }

  protected close() {
    this.dialogRef.close(
      this.entries().filter(entry => entry.state === 'done').length
    );
  }

  private payload(): CreateDocumentDto {
    const folder = this.folder();
    const type = this.documentType();
    const name = this.displayName().trim();
    const tags = this.tags();
    return {
      ...(folder !== UNFILED ? { folderId: folder } : {}),
      ...(type ? { documentType: type } : {}),
      ...(name && this.entries().length === 1 ? { displayName: name } : {}),
      ...(tags.length ? { tags } : {}),
    };
  }

  private async upload(entry: UploadEntry, payload: CreateDocumentDto) {
    if (entry.file.size > MAX_FILE_SIZE) {
      this.patch(entry, { state: 'failed', error: this.tooLarge() });
      return;
    }
    this.patch(entry, { state: 'uploading' });
    try {
      const done = await lastValueFrom(
        this.repository
          .upload(entry.file, payload)
          .pipe(
            tap(event =>
              this.patch(
                entry,
                event.type === 'progress'
                  ? { progress: percentage(event.loaded, event.total) }
                  : { state: 'done', progress: 100, document: event.document }
              )
            )
          )
      );
      if (done.type === 'done') {
        const duplicates = await this.repository.duplicates(done.document);
        this.patch(entry, { duplicates });
      }
    } catch (error) {
      this.patch(entry, {
        state: 'failed',
        error: error instanceof ApiError ? error.message : String(error),
      });
    }
  }

  private patch(entry: UploadEntry, changes: Partial<UploadEntry>) {
    this.entries.update(entries =>
      entries.map(e => (e.id === entry.id ? { ...e, ...changes } : e))
    );
  }
}
