import { AttachmentStatus } from '@vuestra/attachments/api';
import { DocumentType } from './document-type';

export interface DocumentStatisticsDto {
  /** Non-deleted documents. */
  count: number;
  /** Bytes of the current versions of the non-deleted documents. */
  totalSize: number;
  /** Documents per status, including deleted ones. */
  byStatus: Partial<Record<AttachmentStatus, number>>;
  /** Non-deleted documents per type; documents without type are left out. */
  byDocumentType: Partial<Record<DocumentType, number>>;
  /** Non-deleted documents without type. */
  unclassified: number;
}
