import { computed, inject } from '@angular/core';
import { injectQuery } from '@vuestra/core/http';
import { NotebookDto } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';

/**
 * Notebooks of the current user as list and lookup map. Must be called in an
 * injection context.
 */
export function injectNotebooks() {
  const repository = inject(NotesWorkspaceRepository);
  const query = injectQuery(() => repository.notebooks());
  const list = computed<NotebookDto[]>(() => query.data()?.data ?? []);
  const byId = computed(() => new Map(list().map(n => [n.id, n])));
  return { query, list, byId };
}

/** Full path of a notebook, e.g. "University / Algebra". */
export function notebookPath(
  notebook: NotebookDto,
  byId: Map<string, NotebookDto>
): string {
  const names = [notebook.name];
  let parent = notebook.parentId ? byId.get(notebook.parentId) : undefined;
  // guard against cycles
  for (let i = 0; parent && i < 20; i++) {
    names.unshift(parent.name);
    parent = parent.parentId ? byId.get(parent.parentId) : undefined;
  }
  return names.join(' / ');
}
