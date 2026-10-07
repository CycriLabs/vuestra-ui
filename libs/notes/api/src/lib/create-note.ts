import { NoteStatus } from './note-status';
import { NoteType } from './note-type';

export interface CreateNoteDto {
  name: string;
  orderIndex?: number;
  content?: string | null;
  status: NoteStatus;
  businessModule?: string;
  businessType?: string;
  businessIdentifier?: string;
  type?: NoteType;
  notebookId?: string | null;
  pinned?: boolean;
  tags?: string[];
  body?: string | null;
  /**
   * Searchable text; derived from `content` by the backend if omitted.
   */
  plainText?: string;
  expiresAt?: string | null;
}
