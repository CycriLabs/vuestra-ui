/** A previous version of a document; the current one is the document itself. */
export interface DocumentVersionDto {
  id: string;
  version: number;
  originalName: string;
  fileType: string;
  size: number;
  contentHash: string | null;
  creator: string;
  created: string;
}
