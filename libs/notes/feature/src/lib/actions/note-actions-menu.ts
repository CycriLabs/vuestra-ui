import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteDto, NoteSummaryDto } from '@eam-js/notes/api';
import { NotesActions } from '../state/notes-actions';

type Note = NoteDto | NoteSummaryDto;

/**
 * "More" menu with the organizing actions of a note.
 */
@Component({
  selector: 'note-actions-menu',
  imports: [TranslocoDirective, Button, Icon, MenuImports],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <button
        eamxButton
        size="icon-s"
        variant="none"
        [attr.aria-label]="t('actions.more')"
        [eamxMenuTrigger]="menu"
        (click)="$event.preventDefault(); $event.stopPropagation()"
      >
        <eamx-icon size="s">more_horiz</eamx-icon>
      </button>
      <eamx-menu #menu="ngMenu">
        <ng-template ngMenuContent>
          @if (versions()) {
            <button eamxMenuItem value="version" (click)="saveVersion.emit()">
              <eamx-icon size="s">bookmark</eamx-icon>
              {{ t('history.save-version') }}
            </button>
            <eamx-menu-separator />
          }
          @if (status() === 'ACTIVE') {
            <button
              eamxMenuItem
              value="pin"
              (click)="actions.togglePin(note())"
            >
              <eamx-icon size="s">{{
                note().pinned ? 'keep_off' : 'keep'
              }}</eamx-icon>
              {{ t(note().pinned ? 'actions.unpin' : 'actions.pin') }}
            </button>
            <button
              eamxMenuItem
              value="move"
              (click)="actions.chooseNotebook(note())"
            >
              <eamx-icon size="s">drive_file_move</eamx-icon>
              {{ t('actions.move') }}
            </button>
            @if (note().expiresAt) {
              <button eamxMenuItem value="keep" (click)="actions.keep(note())">
                <eamx-icon size="s">timer_off</eamx-icon>
                {{ t('actions.keep') }}
              </button>
            }
            <button
              eamxMenuItem
              value="archive"
              (click)="actions.archive(note())"
            >
              <eamx-icon size="s">archive</eamx-icon>
              {{ t('actions.archive') }}
            </button>
            <eamx-menu-separator />
            <button
              eamxMenuItem
              value="trash"
              variant="destructive"
              (click)="onTrash()"
            >
              <eamx-icon size="s">delete</eamx-icon>
              {{ t('actions.trash') }}
            </button>
          } @else {
            <button
              eamxMenuItem
              value="restore"
              (click)="actions.restore(note())"
            >
              <eamx-icon size="s">restore_from_trash</eamx-icon>
              {{ t('actions.restore') }}
            </button>
          }
        </ng-template>
      </eamx-menu>
    </ng-container>
  `,
})
export class NoteActionsMenu {
  readonly note = input.required<Note>();
  /** Offers "Save version", which emits {@link saveVersion}. */
  readonly versions = input(false, { transform: booleanAttribute });

  readonly trashed = output<void>();
  readonly saveVersion = output<void>();

  protected readonly actions = inject(NotesActions);
  protected readonly status = computed(() => this.note().status);

  protected async onTrash() {
    await this.actions.trash(this.note());
    this.trashed.emit();
  }
}
