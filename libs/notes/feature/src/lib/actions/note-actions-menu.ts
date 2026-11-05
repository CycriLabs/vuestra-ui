import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteDto, NoteSummaryDto } from '@vuestra/notes/api';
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
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t('actions.more')"
        [vxMenuTrigger]="menu"
        (click)="$event.preventDefault(); $event.stopPropagation()"
      >
        <vx-icon size="s">more_horiz</vx-icon>
      </button>
      <vx-menu #menu="ngMenu">
        <ng-template ngMenuContent>
          @if (versions()) {
            <button value="version" vxMenuItem (click)="saveVersion.emit()">
              <vx-icon size="s">bookmark</vx-icon>
              {{ t('history.save-version') }}
            </button>
            <vx-menu-separator />
          }
          @if (status() === 'ACTIVE') {
            <button value="pin" vxMenuItem (click)="actions.togglePin(note())">
              <vx-icon size="s">{{
                note().pinned ? 'keep_off' : 'keep'
              }}</vx-icon>
              {{ t(note().pinned ? 'actions.unpin' : 'actions.pin') }}
            </button>
            <button
              value="move"
              vxMenuItem
              (click)="actions.chooseNotebook(note())"
            >
              <vx-icon size="s">drive_file_move</vx-icon>
              {{ t('actions.move') }}
            </button>
            @if (note().expiresAt) {
              <button value="keep" vxMenuItem (click)="actions.keep(note())">
                <vx-icon size="s">timer_off</vx-icon>
                {{ t('actions.keep') }}
              </button>
            }
            <button
              value="archive"
              vxMenuItem
              (click)="actions.archive(note())"
            >
              <vx-icon size="s">archive</vx-icon>
              {{ t('actions.archive') }}
            </button>
            <vx-menu-separator />
            <button
              value="trash"
              variant="destructive"
              vxMenuItem
              (click)="onTrash()"
            >
              <vx-icon size="s">delete</vx-icon>
              {{ t('actions.trash') }}
            </button>
          } @else {
            <button
              value="restore"
              vxMenuItem
              (click)="actions.restore(note())"
            >
              <vx-icon size="s">restore_from_trash</vx-icon>
              {{ t('actions.restore') }}
            </button>
          }
        </ng-template>
      </vx-menu>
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
