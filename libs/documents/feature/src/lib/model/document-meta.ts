import { AttachmentStatus } from '@vuestra/attachments/api';
import { TagVariant } from '@vuestra/components/tag';

/** Groups of file types offered as filter, by the prefix of their MIME type. */
export type FileKind = 'pdf' | 'image' | 'text' | 'office' | 'audio' | 'video';

export const FILE_KINDS: Record<FileKind, string> = {
  pdf: 'application/pdf',
  image: 'image/',
  text: 'text/',
  office: 'application/vnd.',
  audio: 'audio/',
  video: 'video/',
};

/**
 * Status changes a document allows, by its status. Deleting is always
 * possible and not listed.
 */
export const STATUS_TRANSITIONS: Record<AttachmentStatus, AttachmentStatus[]> =
  {
    [AttachmentStatus.DRAFT]: [AttachmentStatus.PUBLISHED],
    [AttachmentStatus.PUBLISHED]: [AttachmentStatus.ARCHIVED],
    [AttachmentStatus.ARCHIVED]: [AttachmentStatus.PUBLISHED],
    [AttachmentStatus.DELETED]: [AttachmentStatus.RECOVERED],
    [AttachmentStatus.RECOVERED]: [AttachmentStatus.PUBLISHED],
  };

export function canTransition(
  from: AttachmentStatus,
  to: AttachmentStatus
): boolean {
  return STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export const STATUS_VARIANTS: Record<AttachmentStatus, TagVariant> = {
  [AttachmentStatus.DRAFT]: 'warning',
  [AttachmentStatus.PUBLISHED]: 'success',
  [AttachmentStatus.ARCHIVED]: 'secondary',
  [AttachmentStatus.DELETED]: 'error',
  [AttachmentStatus.RECOVERED]: 'info',
};

/**
 * Normalizes a tag like the backend: trimmed, leading `#` removed, lower
 * case, at most 64 characters; `null` if nothing is left.
 */
export function normalizeTag(tag: string): string | null {
  const result = tag
    .trim()
    .replace(/^#+/, '')
    .trim()
    .toLowerCase()
    .slice(0, 64)
    .trim();
  return result || null;
}

/** Characters that add a typed tag besides Enter; tags have no spaces. */
export const TAG_SEPARATORS = [',', ' '];
