/** Data type of dragged documents; the data is a JSON array of their IDs. */
export const DOCUMENTS_DRAG_TYPE = 'application/x-vuestra-documents';

export function readDraggedDocuments(event: DragEvent): string[] {
  try {
    const ids = JSON.parse(
      event.dataTransfer?.getData(DOCUMENTS_DRAG_TYPE) || '[]'
    );
    return Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
}
