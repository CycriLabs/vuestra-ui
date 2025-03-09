export enum AttachmentStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
  DELETED = 'DELETED',
  RECOVERED = 'RECOVERED',
}

export const AttachmentStatusNames = {
  [AttachmentStatus.DRAFT]: 'Draft',
  [AttachmentStatus.PUBLISHED]: 'Published',
  [AttachmentStatus.ARCHIVED]: 'Archived',
  [AttachmentStatus.DELETED]: 'Deleted',
  [AttachmentStatus.RECOVERED]: 'Recovered',
};
