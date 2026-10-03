import { NoteStatus } from './note-status';

/**
 * Only `name`, `content` and `status` are applied by the backend; `null`
 * values are ignored.
 */
export interface UpdateNoteDto {
  name?: string;
  content?: string | null;
  status?: NoteStatus;
}
