import { computed, inject } from '@angular/core';
import { injectQuery } from '@eam-js/core/http';
import { NoteSummaryDto } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { displayName } from '../../model/display-name';

/** Lookup of the user's notes, e.g. for titles of linked notes. */
export function injectNoteLookup() {
  const repository = inject(NotesWorkspaceRepository);
  const query = injectQuery(() => repository.summaries({}));
  const byId = computed(
    () =>
      new Map<string, NoteSummaryDto>(
        (query.data()?.data ?? []).map(n => [n.id, n])
      )
  );
  const title = (id: string) => displayName(byId().get(id)?.name);
  return { query, byId, title };
}
