import { AttachmentStatus } from '@vuestra/attachments/api';
import { CollectionRequestDto } from '@vuestra/backend/api';
import { DocumentType } from './document-type';

/**
 * Criteria of the documents list, combined with AND. Deleted documents are
 * only returned with `status: DELETED`.
 */
export interface DocumentsFilterParamDto extends CollectionRequestDto {
  /** Words that each must occur in the name, description or a tag. */
  search?: string;
  documentType?: DocumentType;
  /** Only documents without type. */
  unclassified?: boolean;
  tag?: string;
  folderId?: string;
  /** Only documents without folder. */
  unfiled?: boolean;
  status?: AttachmentStatus;
  /** Prefix of the MIME type, e.g. `image/`. */
  fileType?: string;
  contentHash?: string;
}
