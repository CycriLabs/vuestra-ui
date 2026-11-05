import { AttachmentDto, AttachmentStatus } from '@vuestra/attachments/api';
import { DocumentType } from './document-type';

/**
 * An attachment of the `DOCUMENTS` module, with the document metadata always
 * set.
 */
export interface DocumentDto extends AttachmentDto {
  description: string | null;
  documentType: DocumentType | null;
  tags: string[];
  folderId: string | null;
  contentHash: string | null;
  version: number;
  /** Who uploaded the current version of the content. */
  contentCreator: string | null;
  /** When the current version of the content was uploaded. */
  contentCreated: string | null;
}

/** Metadata of a new document; the file itself is sent separately. */
export interface CreateDocumentDto {
  /** Defaults to the file name. */
  displayName?: string;
  description?: string;
  documentType?: DocumentType;
  tags?: string[];
  folderId?: string;
}

/** Partial update of a document; absent fields remain unchanged. */
export interface UpdateDocumentDto {
  displayName?: string;
  /** An empty string clears the description. */
  description?: string;
  documentType?: DocumentType;
  clearDocumentType?: boolean;
  /** Replaces all tags. */
  tags?: string[];
  folderId?: string;
  /** Moves the document to the top level ("unfiled"). */
  clearFolder?: boolean;
  status?: AttachmentStatus;
}
