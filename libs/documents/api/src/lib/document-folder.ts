export interface DocumentFolderDto {
  id: string;
  name: string;
  parentId: string | null;
  /** Non-deleted documents directly in the folder. */
  documentCount: number;
  creator: string;
  created: string;
  updated: string;
}

export interface CreateDocumentFolderDto {
  name: string;
  parentId?: string;
}

export interface UpdateDocumentFolderDto {
  name?: string;
  parentId?: string;
  /** Moves the folder to the top level. */
  clearParent?: boolean;
}
