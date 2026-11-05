import { computed, DestroyRef, inject, Service, signal } from '@angular/core';
import { ToastService } from '@vuestra/components/toast';
import { injectMutation } from '@vuestra/core/http';
import { NoteDto, UpdateNoteDto } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { History } from '@vuestra/components/history';
import { NoteBody } from '../model/note-body-format';
import { displayName } from '../model/display-name';
import { plainText } from '../model/note-body';
import { normalizeTag } from '../model/note-meta';

const SAVE_DELAY = 2000;

export type SaveState = 'saved' | 'dirty' | 'saving' | 'error';

interface Snapshot {
  body: NoteBody | null;
  content: string;
}

/**
 * Editing state of the open note: local draft, debounced autosave and
 * undo/redo. Editors only call {@link setBody}/{@link setContent} and never
 * talk to the backend themselves.
 */
@Service({ autoProvided: false })
export class NoteEditorStore {
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly toast = inject(ToastService);
  private readonly updateMutation = injectMutation(() =>
    this.repository.updateNote()
  );
  private readonly versionMutation = injectMutation(() =>
    this.repository.createVersion()
  );

  /** Last state known from the server. */
  readonly note = signal<NoteDto | null>(null);
  readonly name = signal('');
  readonly tags = signal<string[]>([]);
  readonly content = signal('');
  readonly body = signal<NoteBody | null>(null);
  /** Searchable text not contained in the note itself (e.g. PDF text). */
  readonly extraText = signal('');
  readonly saveState = signal<SaveState>('saved');
  readonly lastSaved = signal<Date | null>(null);

  readonly history = new History<Snapshot>(200, 1500);
  readonly canUndo = this.history.canUndo;
  readonly canRedo = this.history.canRedo;

  readonly id = computed(() => this.note()?.id ?? null);

  private dirty = new Set<'name' | 'tags' | 'content' | 'body' | 'text'>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private saving: Promise<unknown> | null = null;

  constructor() {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (this.dirty.size > 0 || this.saving) {
        this.flush();
        event.preventDefault();
      }
    };
    window.addEventListener('beforeunload', beforeUnload);
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('beforeunload', beforeUnload);
      this.flush();
    });
  }

  /** Loads a note into the editor, saving pending changes of the previous one. */
  load(note: NoteDto, body: NoteBody | null) {
    if (this.note()?.id !== note.id) {
      this.flush();
      this.history.clear();
    }
    this.dirty.clear();
    this.note.set(note);
    this.name.set(displayName(note.name));
    this.tags.set(note.tags ?? []);
    this.content.set(note.content ?? '');
    this.body.set(body);
    this.saveState.set('saved');
  }

  setName(name: string) {
    this.name.set(name);
    this.markDirty('name');
  }

  setTags(tags: string[]) {
    const normalized = [...new Set(tags.map(normalizeTag).filter(Boolean))];
    this.tags.set(normalized);
    this.markDirty('tags');
    this.schedule(0);
  }

  /**
   * Updates the body. `group` merges consecutive changes into one undo step
   * (e.g. typing in the same block).
   */
  setBody(body: NoteBody, options: { content?: string; group?: string } = {}) {
    this.history.record(
      { body: this.body(), content: this.content() },
      options.group
    );
    this.body.set(body);
    this.markDirty('body');
    if (options.content !== undefined && options.content !== this.content()) {
      this.content.set(options.content);
      this.markDirty('content');
    }
  }

  /** Updates the body without an undo step, e.g. for pan & zoom. */
  replaceBody(body: NoteBody) {
    this.body.set(body);
    this.markDirty('body');
  }

  setContent(content: string, group = 'content') {
    this.history.record({ body: this.body(), content: this.content() }, group);
    this.content.set(content);
    this.markDirty('content');
  }

  /**
   * Sets searchable text from outside the note. `save: false` only keeps it
   * for later saves, when the server already has it.
   */
  setExtraText(text: string, save = true) {
    if (text !== this.extraText()) {
      this.extraText.set(text);
      if (save) {
        this.markDirty('text');
      }
    }
  }

  undo() {
    const previous = this.history.undo({
      body: this.body(),
      content: this.content(),
    });
    this.restore(previous);
  }

  redo() {
    const next = this.history.redo({
      body: this.body(),
      content: this.content(),
    });
    this.restore(next);
  }

  /** Saves immediately. */
  flush(): Promise<unknown> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    return this.save();
  }

  async saveVersion(label: string | null = null) {
    const id = this.id();
    if (!id) {
      return;
    }
    await this.flush();
    await this.versionMutation.mutateAsync({ id, label });
    this.toast.success({ message: 'notesApp.history.saved' });
  }

  private restore(snapshot: Snapshot | null) {
    if (!snapshot) {
      return;
    }
    this.body.set(snapshot.body);
    this.content.set(snapshot.content);
    this.markDirty('body');
    this.markDirty('content');
  }

  private markDirty(field: 'name' | 'tags' | 'content' | 'body' | 'text') {
    this.dirty.add(field);
    this.saveState.set('dirty');
    this.schedule(SAVE_DELAY);
  }

  private schedule(delay: number) {
    if (this.timer) {
      clearTimeout(this.timer);
    }
    this.timer = setTimeout(() => {
      this.timer = null;
      this.save();
    }, delay);
  }

  /**
   * Captures the dirty fields synchronously (so switching notes can't mix
   * them up) and queues the request after any running one.
   */
  private save(): Promise<unknown> {
    const id = this.id();
    if (!id || this.dirty.size === 0) {
      return this.saving ?? Promise.resolve();
    }
    const fields = this.dirty;
    this.dirty = new Set();
    const payload = this.payload(fields);
    const previous = this.saving ?? Promise.resolve();
    const request = previous
      .catch(() => undefined)
      .then(() => this.send(id, payload, fields));
    this.saving = request;
    request.finally(() => {
      if (this.saving === request) {
        this.saving = null;
      }
    });
    return request;
  }

  private payload(fields: Set<string>): UpdateNoteDto {
    const payload: UpdateNoteDto = {};
    if (fields.has('name')) {
      payload.name = this.name();
    }
    if (fields.has('tags')) {
      payload.tags = this.tags();
    }
    if (fields.has('content') || fields.has('body') || fields.has('text')) {
      const body = this.body();
      payload.content = this.content();
      if (body) {
        payload.body = JSON.stringify(body);
      }
      payload.plainText = plainText(this.content(), body, this.extraText());
    }
    return payload;
  }

  private async send(
    id: string,
    payload: UpdateNoteDto,
    fields: Set<'name' | 'tags' | 'content' | 'body' | 'text'>
  ) {
    const current = () => this.id() === id;
    if (current()) {
      this.saveState.set('saving');
    }
    try {
      const saved = await this.updateMutation.mutateAsync({ id, payload });
      if (current()) {
        this.note.set(saved);
        this.lastSaved.set(new Date());
        this.saveState.set(this.dirty.size ? 'dirty' : 'saved');
      }
    } catch {
      if (current()) {
        fields.forEach(field => this.dirty.add(field));
        this.saveState.set('error');
        this.schedule(SAVE_DELAY * 4);
      } else {
        this.toast.error({ message: 'notesApp.editor.save-failed' });
      }
    }
  }
}
