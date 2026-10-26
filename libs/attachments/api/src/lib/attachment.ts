import { AttachmentStatus } from './attachment-status';

export interface AttachmentDto {
  id: string;
  displayName: string;
  originalName: string;
  fileType: string;
  size: number;
  businessModule: string;
  businessType: string;
  businessIdentifier: string;
  status: AttachmentStatus;
  /** Free text describing the attachment. */
  description?: string | null;
  /** Classification of a document, e.g. `CONTRACT`. */
  documentType?: string | null;
  /** Normalized tags: lower case, without leading `#`, sorted. */
  tags?: string[];
  /** Folder of a document; `null` for unfiled documents. */
  folderId?: string | null;
  /** SHA-256 (hex) of the current content. */
  contentHash?: string | null;
  /** Number of the current version, starting with 1. */
  version?: number;
  creator: string;
  created: string;
  updated: string;
}
