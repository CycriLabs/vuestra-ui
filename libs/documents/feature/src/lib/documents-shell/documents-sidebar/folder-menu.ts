import { Component, inject, Injector, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentFolderDto } from '@vuestra/documents/api';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { filter } from 'rxjs';
import { folderWithDescendants } from '../../model/folder-tree';
import {
  FolderPickerData,
  FolderPickerDialog,
  FolderPickerResult,
} from '../../shared/folder-picker-dialog';

/** Actions of a folder in the tree: new subfolder, rename, move, delete. */
@Component({
  selector: 'folder-menu',
  imports: [TranslocoDirective, Button, Icon, MenuImports],
  template: `
    <ng-container *transloco="let t; prefix: 'documents.folders'">
      <button
        size="icon-xs"
        variant="none"
        vxButton
        [attr.aria-label]="t('actions', { name: folder().name })"
        [vxMenuTrigger]="menu"
        (click)="$event.preventDefault(); $event.stopPropagation()"
      >
        <vx-icon size="s">more_horiz</vx-icon>
      </button>
      <vx-menu #menu="ngMenu">
        <ng-template ngMenuContent>
          <button value="sub" vxMenuItem (click)="createSub.emit()">
            <vx-icon size="s">create_new_folder</vx-icon>
            {{ t('create-sub') }}
          </button>
          <button value="rename" vxMenuItem (click)="rename.emit()">
            <vx-icon size="s">edit</vx-icon>
            {{ t('rename') }}
          </button>
          <button value="move" vxMenuItem (click)="move()">
            <vx-icon size="s">drive_file_move</vx-icon>
            {{ t('move') }}
          </button>
          <vx-menu-separator />
          <button
            value="delete"
            variant="destructive"
            vxMenuItem
            (click)="remove()"
          >
            <vx-icon size="s">delete</vx-icon>
            {{ t('delete') }}
          </button>
        </ng-template>
      </vx-menu>
    </ng-container>
  `,
})
export class FolderMenu {
  private readonly injector = inject(Injector);
  private readonly repository = inject(DocumentsRepository);
  private readonly confirmation = inject(ConfirmationService);
  private readonly dialog = inject(Dialog);

  readonly folder = input.required<DocumentFolderDto>();

  readonly createSub = output<void>();
  readonly rename = output<void>();
  /** Emits after the folder was deleted. */
  readonly deleted = output<void>();

  private readonly foldersQuery = injectQuery(() => this.repository.folders());
  private readonly updateMutation = injectMutation(() =>
    this.repository.updateFolder()
  );
  private readonly deleteMutation = injectMutation(() =>
    this.repository.deleteFolder()
  );

  protected move() {
    const folder = this.folder();
    this.dialog
      .open<FolderPickerResult, FolderPickerData>(FolderPickerDialog, {
        data: {
          title: 'folders.move-title',
          current: folder.parentId,
          exclude: folderWithDescendants(
            folder.id,
            this.foldersQuery.data()?.data ?? []
          ),
        },
        injector: this.injector,
        width: '480px',
      })
      .closed.pipe(filter(result => !!result))
      .subscribe(({ folderId }) =>
        this.updateMutation.mutate({
          id: folder.id,
          payload: folderId ? { parentId: folderId } : { clearParent: true },
        })
      );
  }

  protected remove() {
    const folder = this.folder();
    this.confirmation
      .open({
        title: 'documents.folders.delete-title',
        message: 'documents.folders.delete-message',
        params: { name: folder.name },
      })
      .pipe(truthy())
      .subscribe(() =>
        this.deleteMutation.mutate(folder.id, {
          onSuccess: () => this.deleted.emit(),
        })
      );
  }
}
