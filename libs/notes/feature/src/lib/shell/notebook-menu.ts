import { Component, inject, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { injectMutation } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NotebookDto } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { NOTEBOOK_COLORS } from '../model/notebook-tree';
import { NotesActions } from '../state/notes-actions';

/** Actions of a notebook in the tree: new note, color, delete and more. */
@Component({
  selector: 'notebook-menu',
  imports: [TranslocoDirective, Button, Icon, MenuImports],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <button
        size="icon-xs"
        variant="none"
        vxButton
        [attr.aria-label]="t('notebook.actions')"
        [vxMenuTrigger]="menu"
        (click)="$event.preventDefault(); $event.stopPropagation()"
      >
        <vx-icon size="s">more_horiz</vx-icon>
      </button>
      <vx-menu #menu="ngMenu">
        <ng-template ngMenuContent>
          <button
            value="new"
            vxMenuItem
            (click)="actions.create('PAGE', { notebookId: notebook().id })"
          >
            <vx-icon size="s">note_add</vx-icon>
            {{ t('notebook.new-note') }}
          </button>
          <button value="sub" vxMenuItem (click)="createSub.emit()">
            <vx-icon size="s">create_new_folder</vx-icon>
            {{ t('notebook.create-sub') }}
          </button>
          <button value="rename" vxMenuItem (click)="rename.emit()">
            <vx-icon size="s">edit</vx-icon>
            {{ t('notebook.rename') }}
          </button>
          <div class="flex gap-1 px-2 py-1.5">
            @for (color of colors; track color) {
              <button
                class="size-5 rounded-full"
                type="button"
                [attr.aria-label]="color"
                [style.background]="color"
                (click)="setColor(color)"
              ></button>
            }
          </div>
          <vx-menu-separator />
          <button
            value="delete"
            variant="destructive"
            vxMenuItem
            (click)="remove()"
          >
            <vx-icon size="s">delete</vx-icon>
            {{ t('notebook.delete') }}
          </button>
        </ng-template>
      </vx-menu>
    </ng-container>
  `,
})
export class NotebookMenu {
  protected readonly actions = inject(NotesActions);
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly confirmation = inject(ConfirmationService);

  readonly notebook = input.required<NotebookDto>();

  readonly createSub = output<void>();
  readonly rename = output<void>();

  protected readonly colors = NOTEBOOK_COLORS;

  private readonly updateMutation = injectMutation(() =>
    this.repository.updateNotebook()
  );
  private readonly deleteMutation = injectMutation(() =>
    this.repository.deleteNotebook()
  );

  protected setColor(color: string) {
    this.updateMutation.mutate({ id: this.notebook().id, payload: { color } });
  }

  protected remove() {
    const notebook = this.notebook();
    this.confirmation
      .open({
        title: 'notesApp.notebook.delete',
        message: 'notesApp.notebook.delete-message',
        params: { name: notebook.name },
      })
      .pipe(truthy())
      .subscribe(() => this.deleteMutation.mutate(notebook.id));
  }
}
