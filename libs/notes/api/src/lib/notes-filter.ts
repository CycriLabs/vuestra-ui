import { CollectionRequestDto } from '@vuestra/backend/api';
import { NoteStatus } from './note-status';
import { NoteType } from './note-type';

export interface NotesFilterDto extends CollectionRequestDto {
  search?: string;
  notebookId?: string;
  /**
   * Only notes without a notebook.
   */
  inbox?: boolean;
  tag?: string;
  type?: NoteType;
  pinned?: boolean;
  status?: NoteStatus;
  /**
   * `true` only expiring notes, `false` only permanent ones.
   */
  scratch?: boolean;
  /**
   * Defaults to `true`: notes attached to business entities are excluded.
   */
  standalone?: boolean;
}
