import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Select } from '@eam-js/components/select';
import { injectQuery } from '@eam-js/core/http';
import { translateSignal, TranslocoDirective } from '@eam-js/core/i18n';
import { DocumentsRepository } from '@eam-js/documents/data-access';
import { UNFILED } from '../model/documents-params';
import { folderPath, folderTree } from '../model/folder-tree';

export interface FolderPickerData {
  /** Translation key of the title. */
  title: string;
  /** The current folder; `null` for the top level. */
  current: string | null;
  /** Folders that can't be chosen, e.g. a folder and its descendants. */
  exclude?: ReadonlySet<string>;
}

/**
 * The chosen folder; `null` for the top level. Closing without a choice
 * yields `undefined`.
 */
export type FolderPickerResult = { folderId: string | null };

/** Asks for a folder, e.g. to move documents or a folder into it. */
@Component({
  selector: 'folder-picker-dialog',
  imports: [
    TranslocoDirective,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Select,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'documents'">
      <h2 icon="drive_file_move" vx-dialog-title>{{ t(data.title) }}</h2>

      <div vx-dialog-content>
        <vx-form-field>
          <label for="folder-picker" vxLabel>{{ t('folders.folder') }}</label>
          <vx-select
            bindLabel="label"
            bindValue="value"
            id="folder-picker"
            [clearable]="false"
            [items]="options()"
            [value]="selected()"
            (valueChange)="selected.set($event ?? root)"
          />
        </vx-form-field>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close()"
        >
          {{ t('actions.cancel') }}
        </button>
        <button type="button" vx-button (click)="choose()">
          <vx-icon>drive_file_move</vx-icon>
          {{ t('actions.move') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class FolderPickerDialog {
  protected readonly data = inject<FolderPickerData>(DIALOG_DATA);
  protected readonly dialogRef =
    inject<DialogRef<FolderPickerResult>>(DialogRef);
  private readonly repository = inject(DocumentsRepository);
  private readonly topLevel = translateSignal('folders.top-level');

  protected readonly root = UNFILED;
  private readonly foldersQuery = injectQuery(() => this.repository.folders());

  protected readonly selected = signal(this.data.current ?? UNFILED);
  protected readonly options = computed(() => {
    const folders = this.foldersQuery.data()?.data ?? [];
    const byId = new Map(folders.map(folder => [folder.id, folder]));
    const exclude = this.data.exclude ?? new Set<string>();
    return [
      {
        value: UNFILED,
        label: this.topLevel(),
      },
      ...folderTree(folders)
        .filter(node => !exclude.has(node.folder.id))
        .map(node => ({
          value: node.folder.id,
          label: folderPath(node.folder, byId),
        })),
    ];
  });

  protected choose() {
    const selected = this.selected();
    this.dialogRef.close({
      folderId: selected === UNFILED ? null : selected,
    });
  }
}
