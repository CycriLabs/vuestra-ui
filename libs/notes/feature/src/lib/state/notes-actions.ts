import { inject, Injector, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Dialog } from '@eam-js/components/dialog';
import { ToastService } from '@eam-js/components/toast';
import { injectMutation } from '@eam-js/core/http';
import {
  CreateNoteDto,
  NoteDto,
  NoteSummaryDto,
  NoteType,
  UpdateNoteDto,
} from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import {
  emptyCanvas,
  emptyPage,
  emptyPdf,
  emptyResearch,
} from '../model/note-body';
import { DEFAULT_SCRATCH_HOURS, expiresIn } from '../model/note-meta';

type NoteRef = Pick<NoteDto, 'id'> | Pick<NoteSummaryDto, 'id'>;

export interface NewNoteOptions {
  notebookId?: string | null;
  name?: string;
  content?: string;
  tags?: string[];
  /** Lifetime in hours for scratch notes. */
  expiresInHours?: number;
  /** Don't open the created note. */
  stay?: boolean;
}

function initialBody(type: NoteType, content: string): string | null {
  switch (type) {
    case 'CANVAS':
      return JSON.stringify(emptyCanvas());
    case 'RESEARCH':
      return JSON.stringify(emptyResearch());
    case 'PDF':
      return null;
    default:
      return JSON.stringify(emptyPage(content));
  }
}

/**
 * Commands of the notes app that are triggered from many places (sidebar,
 * lists, shortcuts, editors).
 */
@Service({ autoProvided: false })
export class NotesActions {
  private readonly router = inject(Router);
  private readonly dialog = inject(Dialog);
  private readonly injector = inject(Injector);
  private readonly toast = inject(ToastService);
  private readonly repository = inject(NotesWorkspaceRepository);

  private readonly createMutation = injectMutation(() =>
    this.repository.createNote()
  );
  private readonly changeMutation = injectMutation(() =>
    this.repository.changeNote()
  );
  private readonly deleteMutation = injectMutation(() =>
    this.repository.deleteNote()
  );
  private readonly uploadMutation = injectMutation(() =>
    this.repository.uploadAsset()
  );

  /** Notebook the user is currently looking at, used for new notes. */
  readonly currentNotebookId = signal<string | null>(null);
  readonly sidebarOpen = signal(true);

  async create(type: NoteType, options: NewNoteOptions = {}): Promise<NoteDto> {
    const content = options.content ?? '';
    const payload: CreateNoteDto = {
      name: options.name?.trim() || '',
      status: 'ACTIVE',
      type,
      content: type === 'PAGE' ? content : content || null,
      body: initialBody(type, content),
      notebookId:
        options.notebookId === undefined
          ? this.currentNotebookId()
          : options.notebookId,
      tags: options.tags ?? [],
      expiresAt: options.expiresInHours
        ? expiresIn(options.expiresInHours)
        : null,
    };
    const note = await this.createMutation.mutateAsync(payload);
    if (!options.stay) {
      await this.open(note);
    }
    return note;
  }

  createScratch(options: NewNoteOptions = {}) {
    return this.create('PAGE', {
      notebookId: null,
      expiresInHours: DEFAULT_SCRATCH_HOURS,
      ...options,
    });
  }

  /**
   * Creates a PDF note from a file: the note is created first because the
   * file is stored as an asset of it.
   */
  async importPdf(file: File, options: NewNoteOptions = {}): Promise<NoteDto> {
    const note = await this.create('PDF', {
      name: file.name.replace(/\.pdf$/i, ''),
      ...options,
      stay: true,
    });
    const asset = await this.uploadMutation.mutateAsync({
      noteId: note.id,
      file,
      fileName: file.name,
    });
    const updated = await this.changeMutation.mutateAsync({
      id: note.id,
      payload: { body: JSON.stringify(emptyPdf(asset.id, file.name)) },
    });
    if (!options.stay) {
      await this.open(updated);
    }
    return updated;
  }

  open(note: NoteRef) {
    return this.router.navigate(['/notes/n', note.id]);
  }

  update(note: NoteRef, payload: UpdateNoteDto) {
    return this.changeMutation.mutateAsync({ id: note.id, payload });
  }

  togglePin(note: NoteRef & { pinned?: boolean }) {
    return this.update(note, { pinned: !note.pinned });
  }

  moveTo(note: NoteRef, notebookId: string | null) {
    return this.update(
      note,
      notebookId ? { notebookId } : { clearNotebook: true }
    );
  }

  /** Asks for a notebook and moves the note there. */
  async chooseNotebook(note: NoteRef & { notebookId?: string | null }) {
    const { NotebookPicker } = await import('../actions/notebook-picker');
    const ref = this.dialog.open<string | null>(NotebookPicker, {
      data: { current: note.notebookId ?? null },
      injector: this.injector,
      width: '480px',
      maxWidth: '96vw',
      disableClose: false,
    });
    ref.closed.subscribe(notebookId => {
      if (notebookId !== undefined && notebookId !== note.notebookId) {
        this.moveTo(note, notebookId);
      }
    });
  }

  /** Turns a scratch note into a regular note. */
  keep(note: NoteRef) {
    return this.update(note, { clearExpiry: true });
  }

  archive(note: NoteRef) {
    return this.update(note, { status: 'ARCHIVED' });
  }

  restore(note: NoteRef) {
    return this.update(note, { status: 'ACTIVE' });
  }

  async trash(note: NoteRef & { name?: string }) {
    await this.deleteMutation.mutateAsync(note.id);
    const ref = this.toast.info({
      title: 'notesApp.toast.trashed-title',
      message: 'notesApp.toast.trashed-message',
      params: { name: note.name || '…' },
    });
    return ref;
  }

  async openSwitcher(initialQuery = '') {
    const { NoteSwitcher } = await import('../switcher/note-switcher');
    this.dialog.open(NoteSwitcher, {
      data: { query: initialQuery },
      injector: this.injector,
      width: '640px',
      maxWidth: '96vw',
      disableClose: false,
      autoFocus: 'first-tabbable',
    });
  }

  async openCapture() {
    const { QuickCapture } = await import('../capture/quick-capture');
    this.dialog.open(QuickCapture, {
      injector: this.injector,
      width: '600px',
      maxWidth: '96vw',
      disableClose: false,
    });
  }

  async openShortcuts() {
    const { ShortcutsHelp } = await import('../shortcuts/shortcuts-help');
    this.dialog.open(ShortcutsHelp, {
      injector: this.injector,
      width: '560px',
      maxWidth: '96vw',
      disableClose: false,
    });
  }
}
