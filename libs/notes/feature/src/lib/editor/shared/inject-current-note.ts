import { computed, inject } from '@angular/core';
import { injectQuery } from '@vuestra/core/http';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { NoteEditorStore } from '../note-editor-store';

/**
 * Server state of the open note. Unlike the editor draft, this reflects
 * organizing actions (pin, move, keep…) done from menus.
 */
export function injectCurrentNote() {
  const store = inject(NoteEditorStore);
  const repository = inject(NotesWorkspaceRepository);
  const query = injectQuery(() => ({
    ...repository.note(store.id() ?? ''),
    enabled: !!store.id(),
  }));
  return computed(() => query.data() ?? store.note());
}
