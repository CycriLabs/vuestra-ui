import { AttachmentStatus } from '@vuestra/attachments/api';
import { canTransition, normalizeTag } from './document-meta';

describe('document meta', () => {
  it('allows the lifecycle transitions of the backend', () => {
    expect(
      canTransition(AttachmentStatus.DRAFT, AttachmentStatus.PUBLISHED)
    ).toBe(true);
    expect(
      canTransition(AttachmentStatus.DRAFT, AttachmentStatus.ARCHIVED)
    ).toBe(false);
    expect(
      canTransition(AttachmentStatus.ARCHIVED, AttachmentStatus.PUBLISHED)
    ).toBe(true);
    expect(
      canTransition(AttachmentStatus.DELETED, AttachmentStatus.RECOVERED)
    ).toBe(true);
    expect(
      canTransition(AttachmentStatus.DELETED, AttachmentStatus.PUBLISHED)
    ).toBe(false);
  });

  it('normalizes tags like the backend', () => {
    expect(normalizeTag('  ##Tax 2026 ')).toBe('tax 2026');
    expect(normalizeTag('#')).toBeNull();
    expect(normalizeTag('x'.repeat(70))).toHaveLength(64);
  });
});
