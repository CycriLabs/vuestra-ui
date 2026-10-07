import { NoteStatus } from './note-status';
import { NoteType } from './note-type';

/**
 * Lightweight representation of a note for lists, search and switching. The
 * backend omits `null` values, hence the optional properties.
 */
export interface NoteSummaryDto {
  id: string;
  name: string;
  type: NoteType;
  status: NoteStatus;
  notebookId?: string | null;
  pinned: boolean;
  tags?: string[];
  expiresAt?: string | null;
  businessModule?: string | null;
  businessType?: string | null;
  businessIdentifier?: string | null;
  /**
   * Start of the text, or the text around the first match when searching.
   */
  excerpt?: string;
  lastVisited?: string | null;
  creator: string;
  created: string;
  updated: string;
}
