import { Component, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { DialogImports, DialogRef } from '@vuestra/components/dialog';
import { FileUpload } from '@vuestra/components/file-upload';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteExporter } from '../export/note-exporter';
import { NotesActions } from '../state/notes-actions';
import { ImportResult, NoteImporter } from './note-importer';

/** Import files as notes, or download a backup of everything. */
@Component({
  selector: 'import-dialog',
  imports: [
    TranslocoDirective,
    Button,
    DialogImports,
    FileUpload,
    Icon,
    LoadingButtonDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp.import'">
      <h2 icon="upload_file" vx-dialog-title>{{ t('title') }}</h2>
      <div class="flex flex-col gap-4" vx-dialog-content>
        <p class="text-muted-foreground text-sm">{{ t('hint') }}</p>
        <vx-file-upload
          accept=".md,.markdown,.txt,.html,.htm,.pdf,.json,text/*,application/pdf"
          [multiple]="true"
          [(value)]="files"
        />
        @if (result(); as result) {
          <p class="text-sm">
            <vx-icon class="text-success" size="s">check_circle</vx-icon>
            {{ t('done', { count: result.created }) }}
            @if (result.failed.length) {
              <span class="text-destructive">{{
                t('failed', { files: result.failed.join(', ') })
              }}</span>
            }
          </p>
        }
        <div class="flex items-center gap-3 border-t pt-4">
          <span class="text-muted-foreground grow text-sm">{{
            t('backup-hint')
          }}</span>
          <button
            size="sm"
            variant="outline"
            vxButton
            [loading]="exporting()"
            (click)="backup()"
          >
            <vx-icon size="s">download</vx-icon>
            {{ t('backup') }}
          </button>
        </div>
      </div>
      <div align="end" vx-dialog-actions>
        <button variant="outline" vxButton (click)="dialogRef.close()">
          {{ t('close') }}
        </button>
        <button
          vxButton
          [disabled]="!files().length || importing()"
          [loading]="importing()"
          (click)="run()"
        >
          {{ t('import', { count: files().length }) }}
        </button>
      </div>
    </ng-container>
  `,
  providers: [NoteImporter],
})
export class ImportDialog {
  protected readonly dialogRef = inject(DialogRef);
  private readonly importer = inject(NoteImporter);
  private readonly exporter = inject(NoteExporter);
  private readonly actions = inject(NotesActions);

  protected readonly files = signal<File[]>([]);
  protected readonly importing = signal(false);
  protected readonly exporting = signal(false);
  protected readonly result = signal<ImportResult | null>(null);

  protected async run() {
    this.importing.set(true);
    try {
      this.result.set(
        await this.importer.import(
          this.files(),
          this.actions.currentNotebookId()
        )
      );
      this.files.set([]);
    } finally {
      this.importing.set(false);
    }
  }

  protected async backup() {
    this.exporting.set(true);
    try {
      await this.exporter.exportAll();
    } finally {
      this.exporting.set(false);
    }
  }
}
