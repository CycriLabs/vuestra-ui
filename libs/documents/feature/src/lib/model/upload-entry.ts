import { DocumentDto } from '@vuestra/documents/api';

export type UploadState = 'queued' | 'uploading' | 'done' | 'failed';

/** A file of an upload and how far it got. */
export interface UploadEntry {
  id: number;
  file: File;
  state: UploadState;
  /** Percentage of the bytes sent. */
  progress: number;
  document?: DocumentDto;
  /** Other documents with the same content. */
  duplicates?: DocumentDto[];
  error?: string;
}

/** Maximum size of a file, as accepted by the backend (100 MB). */
export const MAX_FILE_SIZE = 100 * 1024 * 1024;

/** Percentage of `loaded` of `total`; 0 while the total is unknown. */
export function percentage(loaded: number, total: number | null): number {
  return total ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
}

let nextEntryId = 0;

/** A queued upload of the given file. */
export function uploadEntry(file: File): UploadEntry {
  return { id: nextEntryId++, file, state: 'queued', progress: 0 };
}
