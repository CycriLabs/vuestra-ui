import { Component, computed, inject, input, output } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { Tooltip } from '@eam-js/components/tooltip';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteActionsMenu } from '../../actions/note-actions-menu';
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
    MenuImports,
    Tooltip,
    NoteActionsMenu,
    NoteTitle,
    SaveStatus,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      @if (!actions.sidebarOpen()) {
        <button
          eamxButton
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('sidebar.expand')"
          (click)="actions.sidebarOpen.set(true)"
        >
          <eamx-icon size="s">left_panel_open</eamx-icon>
        </button>
      }
      <button
        class="hover:bg-muted flex min-w-0 items-center gap-1.5 rounded-md px-2 py-1 text-sm"
        type="button"
        [eamxTooltip]="t('actions.move')"
        (click)="move()"
      >
        @if (notebook(); as notebook) {
          <span
            class="size-2.5 shrink-0 rounded-full"
            [style.background]="notebook.color"
          ></span>
          <span class="text-on-muted truncate">{{ notebookLabel() }}</span>
        } @else {
          <eamx-icon class="text-on-muted" size="s">inbox</eamx-icon>
          <span class="text-on-muted">{{ t('views.inbox') }}</span>
        }
      </button>

      @if (fullBleed()) {
        <eamx-icon class="text-on-muted shrink-0" size="s">{{
          icon()
        }}</eamx-icon>
        <note-title class="min-w-0 grow" [compact]="true" />
      } @else {
        <span class="grow"></span>
      }

      <save-status />
      <button
        eamxButton
        size="icon-s"
        variant="none"
        [attr.aria-label]="t(note()?.pinned ? 'actions.unpin' : 'actions.pin')"
        [attr.aria-pressed]="!!note()?.pinned"
        [eamxTooltip]="t(note()?.pinned ? 'actions.unpin' : 'actions.pin')"
        (click)="togglePin()"
      >
        <eamx-icon size="s" [class.text-primary]="note()?.pinned"
          >keep</eamx-icon
        >
      </button>
      <button
        eamxButton
        size="icon-s"
        [attr.aria-label]="t('info.toggle')"
        [attr.aria-pressed]="infoOpen()"
        [eamxTooltip]="t('info.toggle') + ' (Ctrl+I)'"
        [variant]="infoOpen() ? 'secondary' : 'none'"
        (click)="toggleInfo.emit()"
      >
        <eamx-icon size="s">info</eamx-icon>
      </button>
      @if (note(); as note) {
        <note-actions-menu [note]="note" (trashed)="onTrashed()">
          <button eamxMenuItem value="version" (click)="store.saveVersion()">
            <eamx-icon size="s">bookmark</eamx-icon>
            {{ t('history.save-version') }}
          </button>
          <eamx-menu-separator />
        </note-actions-menu>
      }
    </ng-container>
  `,
  host: {
    class:
      'bg-background/95 relative z-10 flex h-12 shrink-0 items-center gap-1 border-b px-3 backdrop-blur',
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
