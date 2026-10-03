import { NoteStatus } from './note-status';

export interface CreateNoteDto {
  name: string;
  orderIndex?: number;
  content?: string | null;
  status: NoteStatus;
  businessModule?: string;
  businessType?: string;
  businessIdentifier?: string;
}
