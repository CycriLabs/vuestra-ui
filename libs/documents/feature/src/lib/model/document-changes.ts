import {
  DocumentDto,
  DocumentType,
  UpdateDocumentDto,
} from '@vuestra/documents/api';

/** The editable metadata of a document. */
export interface DocumentFormValue {
  displayName: string;
  description: string;
  documentType: DocumentType | null;
  /** `null` for the top level. */
  folderId: string | null;
  tags: string[];
}

export function documentFormValue(document: DocumentDto): DocumentFormValue {
  return {
    displayName: document.displayName,
    description: document.description ?? '',
    documentType: document.documentType ?? null,
    folderId: document.folderId ?? null,
    tags: document.tags ?? [],
  };
}

/**
 * The update of a document to the form value, with the changed fields only;
 * an empty name keeps the current one.
 */
export function documentChanges(
  document: DocumentDto,
  value: DocumentFormValue
): UpdateDocumentDto {
  const current = documentFormValue(document);
  const changes: UpdateDocumentDto = {};
  const displayName = value.displayName.trim();
  if (displayName && displayName !== current.displayName) {
    changes.displayName = displayName;
  }
  const description = value.description.trim();
  if (description !== current.description) {
    changes.description = description;
  }
  if (value.documentType !== current.documentType) {
    if (value.documentType) {
      changes.documentType = value.documentType;
    } else {
      changes.clearDocumentType = true;
    }
  }
  if (value.folderId !== current.folderId) {
    if (value.folderId) {
      changes.folderId = value.folderId;
    } else {
      changes.clearFolder = true;
    }
  }
  const tags = [...new Set(value.tags)].sort();
  if (tags.join('\n') !== [...current.tags].sort().join('\n')) {
    changes.tags = tags;
  }
  return changes;
}
