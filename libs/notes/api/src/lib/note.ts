import { NoteStatus } from './note-status';
import { NoteType } from './note-type';

export interface NoteDto {
  id: string;
  /**
   * Each note can have a name that is freely chosen by the user.
   */
  name: string;
  orderIndex: number;
  /**
   * Rich text as HTML. For page notes this is the text of all text blocks, for
   * research and PDF notes the free-form notes next to the sources.
   */
  content: string | null;
  status: NoteStatus;
  businessModule: string | null;
  businessType: string | null;
  businessIdentifier: string | null;
  creator: string;
  created: string;
  updated: string;
  type?: NoteType;
  notebookId?: string | null;
  pinned?: boolean;
  tags?: string[];
  /**
   * Structured content as JSON, owned by the notes feature and opaque to the
   * backend (except for `"noteLink"` references used for backlinks); `null`
   * for legacy notes that only have `content`.
   */
  body?: string | null;
  expiresAt?: string | null;
  linkedNoteIds?: string[];
}
