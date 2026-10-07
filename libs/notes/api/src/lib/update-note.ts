import { NoteStatus } from './note-status';
import { NoteType } from './note-type';

/**
 * `undefined`/`null` values are ignored by the backend. Use `clearNotebook`
 * and `clearExpiry` to reset the respective fields.
 */
export interface UpdateNoteDto {
  name?: string;
  content?: string | null;
  status?: NoteStatus;
  type?: NoteType;
  notebookId?: string;
  clearNotebook?: boolean;
  pinned?: boolean;
  tags?: string[];
  body?: string;
  plainText?: string;
  expiresAt?: string;
  clearExpiry?: boolean;
}
