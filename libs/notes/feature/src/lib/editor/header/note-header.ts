import { Component, computed, inject, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tooltip } from '@vuestra/components/tooltip';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteActionsMenu } from '../../actions/note-actions-menu';
import { NoteExportMenu } from '../../export/note-export-menu';
import { typeIcon } from '../../model/note-meta';
import { injectNotebooks, notebookPath } from '../../state/inject-notebooks';
import { NotesActions } from '../../state/notes-actions';
import { NoteEditorStore } from '../note-editor-store';
import { injectCurrentNote } from '../shared/inject-current-note';
import { NoteTitle } from './note-title';
import { SaveStatus } from './save-status';

/** Toolbar above every editor: location, save state and note actions. */
@Component({
  selector: 'note-header',
  imports: [
    TranslocoDirective,
    Button,
    Icon,
    Tooltip,
    NoteActionsMenu,
    NoteExportMenu,
    NoteTitle,
    SaveStatus,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      @if (!actions.sidebarOpen()) {
        <button
          size="icon-s"
          variant="none"
          vxButton
          [attr.aria-label]="t('sidebar.expand')"
          (click)="actions.sidebarOpen.set(true)"
        >
          <vx-icon size="s">left_panel_open</vx-icon>
        </button>
      }
      <button
        class="hover:bg-muted flex min-w-0 items-center gap-1.5 rounded-md px-2 py-1 text-sm"
        type="button"
        [vxTooltip]="t('actions.move')"
        (click)="move()"
      >
        @if (notebook(); as notebook) {
          <span
            class="size-2.5 shrink-0 rounded-full"
            [style.background]="notebook.color"
          ></span>
          <span class="text-muted-foreground truncate">{{
            notebookLabel()
          }}</span>
        } @else {
          <vx-icon class="text-muted-foreground" size="s">inbox</vx-icon>
          <span class="text-muted-foreground">{{ t('views.inbox') }}</span>
        }
      </button>

      @if (fullBleed()) {
        <vx-icon class="text-muted-foreground shrink-0" size="s">{{
          icon()
        }}</vx-icon>
        <note-title class="min-w-0 grow" [compact]="true" />
      } @else {
        <span class="grow"></span>
      }

      <save-status />
      <button
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t(note()?.pinned ? 'actions.unpin' : 'actions.pin')"
        [attr.aria-pressed]="!!note()?.pinned"
        [vxTooltip]="t(note()?.pinned ? 'actions.unpin' : 'actions.pin')"
        (click)="togglePin()"
      >
        <vx-icon size="s" [class.text-primary]="note()?.pinned">keep</vx-icon>
      </button>
      <note-export-menu />
      <button
        size="icon-s"
        vxButton
        [attr.aria-label]="t('info.toggle')"
        [attr.aria-pressed]="infoOpen()"
        [variant]="infoOpen() ? 'secondary' : 'none'"
        [vxTooltip]="t('info.toggle') + ' (Ctrl+I)'"
        (click)="toggleInfo.emit()"
      >
        <vx-icon size="s">info</vx-icon>
      </button>
      @if (note(); as note) {
        <note-actions-menu
          versions
          [note]="note"
          (saveVersion)="store.saveVersion()"
          (trashed)="onTrashed()"
        />
      }
    </ng-container>
  `,
  host: {
    class: 'relative z-10 flex h-12 shrink-0 items-center gap-1 border-b px-3',
  },
})
export class NoteHeader {
  readonly fullBleed = input(false);
  readonly infoOpen = input(false);
  readonly toggleInfo = output<void>();

  protected readonly actions = inject(NotesActions);
  protected readonly store = inject(NoteEditorStore);
  protected readonly note = injectCurrentNote();
  private readonly notebooks = injectNotebooks();

  protected readonly icon = computed(() => typeIcon(this.note()?.type));
  protected readonly notebook = computed(() => {
    const id = this.note()?.notebookId;
    return id ? this.notebooks.byId().get(id) : undefined;
  });
  protected readonly notebookLabel = computed(() => {
    const notebook = this.notebook();
    return notebook ? notebookPath(notebook, this.notebooks.byId()) : '';
  });

  protected move() {
    const note = this.note();
    if (note) {
      this.actions.chooseNotebook(note);
    }
  }

  protected togglePin() {
    const note = this.note();
    if (note) {
      this.actions.togglePin(note);
    }
  }

  protected onTrashed() {
    window.history.back();
  }
}
