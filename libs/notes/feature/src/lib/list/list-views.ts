import { NotesFilterDto } from '@vuestra/notes/api';

export type ListView =
  | 'all'
  | 'inbox'
  | 'pinned'
  | 'scratch'
  | 'archive'
  | 'trash'
  | 'notebook'
  | 'tag';

export type SortKey = 'updated' | 'created' | 'name';

export const SORTS: Record<SortKey, NotesFilterDto['$sort']> = {
  updated: ['updated,desc'],
  created: ['created,desc'],
  name: ['name,asc'],
};
const SORT_KEY = 'vuestra-notes.sort';

export const SORT_OPTIONS: { value: SortKey; key: string }[] = [
  { value: 'updated', key: 'list.sort-updated' },
  { value: 'created', key: 'list.sort-created' },
  { value: 'name', key: 'list.sort-name' },
];

export const VIEW_ICONS: Record<ListView, string> = {
  all: 'notes',
  inbox: 'inbox',
  pinned: 'keep',
  scratch: 'timer',
  archive: 'archive',
  trash: 'delete',
  notebook: 'book_2',
  tag: 'tag',
};

/** The query filter of a list view. */
export function filterFor(
  view: ListView,
  notebookId: string,
  tag: string
): NotesFilterDto {
  switch (view) {
    case 'inbox':
      return { inbox: true, scratch: false };
    case 'pinned':
      return { pinned: true };
    case 'scratch':
      return { scratch: true };
    case 'archive':
      return { status: 'ARCHIVED' };
    case 'trash':
      return { status: 'DELETED' };
    case 'notebook':
      return { notebookId };
    case 'tag':
      return { tag };
    default:
      return {};
  }
}

/** The remembered sort order of the lists. */
export function loadSort(): SortKey {
  try {
    const value = localStorage.getItem(SORT_KEY);
    return value === 'created' || value === 'name' ? value : 'updated';
  } catch {
    return 'updated';
  }
}

export function saveSort(sort: SortKey) {
  try {
    localStorage.setItem(SORT_KEY, sort);
  } catch {
    // optional
  }
}
