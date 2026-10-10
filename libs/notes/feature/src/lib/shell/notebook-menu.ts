import { Component, inject, input, output } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { injectMutation } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NotebookDto } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { NOTEBOOK_COLORS } from '../model/notebook-tree';
import { NotesActions } from '../state/notes-actions';

/** Actions of a notebook in the tree: new note, color, delete and more. */
@Component({
  selector: 'notebook-menu',
  imports: [TranslocoDirective, Button, Icon, MenuImports],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <button
        eamxButton
        size="icon-xs"
        variant="none"
        [attr.aria-label]="t('notebook.actions')"
        [eamxMenuTrigger]="menu"
        (click)="$event.preventDefault(); $event.stopPropagation()"
      >
        <eamx-icon size="s">more_horiz</eamx-icon>
      </button>
      <eamx-menu #menu="ngMenu">
        <ng-template ngMenuContent>
          <button
            eamxMenuItem
            value="new"
            (click)="actions.create('PAGE', { notebookId: notebook().id })"
          >
            <eamx-icon size="s">note_add</eamx-icon>
            {{ t('notebook.new-note') }}
          </button>
          <button eamxMenuItem value="sub" (click)="createSub.emit()">
            <eamx-icon size="s">create_new_folder</eamx-icon>
            {{ t('notebook.create-sub') }}
          </button>
          <button eamxMenuItem value="rename" (click)="rename.emit()">
            <eamx-icon size="s">edit</eamx-icon>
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
          <eamx-menu-separator />
          <button
            eamxMenuItem
            value="delete"
            variant="destructive"
            (click)="remove()"
          >
            <eamx-icon size="s">delete</eamx-icon>
            {{ t('notebook.delete') }}
          </button>
        </ng-template>
      </eamx-menu>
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
