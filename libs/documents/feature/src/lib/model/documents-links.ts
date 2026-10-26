import { DOCUMENTS_PARAMS, DocumentsView } from './documents-params';

/** Route of the documents list. */
export const DOCUMENTS_MANAGER = '/documents/documents-manager';

/**
 * Query parameters that show a view; they reset the folder and the page and
 * close the details, but keep the other filters.
 */
export function viewParams(view: DocumentsView) {
  return {
    [DOCUMENTS_PARAMS.view]: view === 'all' ? null : view,
    [DOCUMENTS_PARAMS.folder]: null,
    [DOCUMENTS_PARAMS.page]: null,
    [DOCUMENTS_PARAMS.document]: null,
  };
}

/** Query parameters that show the documents of a folder. */
export function folderParams(folder: string) {
  return {
    [DOCUMENTS_PARAMS.view]: null,
    [DOCUMENTS_PARAMS.folder]: folder,
    [DOCUMENTS_PARAMS.page]: null,
    [DOCUMENTS_PARAMS.document]: null,
  };
}

/** Query parameters that filter by a tag; a second click removes it. */
export function tagParams(tag: string, current: string | null) {
  return {
    [DOCUMENTS_PARAMS.tag]: tag === current ? null : tag,
    [DOCUMENTS_PARAMS.page]: null,
    [DOCUMENTS_PARAMS.document]: null,
  };
}
