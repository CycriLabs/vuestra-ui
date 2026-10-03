import { NoteStatus } from './note-status';

export interface NoteDto {
  id: string;
  /**
   * Each note can have a name that is freely chosen by the user.
   */
  name: string;
  orderIndex: number;
  content: string | null;
  status: NoteStatus;
  businessModule: string | null;
  businessType: string | null;
  businessIdentifier: string | null;
  creator: string;
  created: string;
  updated: string;
}
