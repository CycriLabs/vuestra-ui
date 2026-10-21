import {
  AttachmentListItem,
  AttachmentsAdapter,
} from '@eam-js/attachments/shared';
import { defer, of, throwError } from 'rxjs';

interface StoredAttachment {
  item: AttachmentListItem;
  content: Blob;
}

/** Kept per query key, so the attachments survive navigating away and back. */
const STORE = new Map<string, StoredAttachment[]>();

/**
 * Keeps attachments in memory until the projects API supports them; they are
 * lost on reload.
 *
 * @param queryKey Identifies the entity, e.g. `['attachments', 'PROJECT', id]`.
 * @param creator Person shown as creator of uploaded attachments.
 */
export function mockAttachmentsAdapter(
  queryKey: readonly string[],
  creator: string
): AttachmentsAdapter {
  const key = queryKey.join('/');
  const stored = () => STORE.get(key) ?? [];

  return {
    queryKey,
    list: () => defer(() => of(stored().map(({ item }) => item))),
    upload: (file, displayName) =>
      defer(() => {
        const item: AttachmentListItem = {
          id: crypto.randomUUID(),
          displayName: displayName ?? file.name,
          originalName: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          creator,
          created: new Date().toISOString(),
        };
        STORE.set(key, [...stored(), { item, content: file }]);
        return of(item);
      }),
    download: attachment =>
      defer(() => {
        const found = stored().find(({ item }) => item.id === attachment.id);
        return found
          ? of(found.content)
          : throwError(() => new Error('The attachment does not exist.'));
      }),
    remove: attachment =>
      defer(() => {
        STORE.set(
          key,
          stored().filter(({ item }) => item.id !== attachment.id)
        );
        return of(undefined);
      }),
  };
}
