export type NoteVersionKind = 'AUTO' | 'MANUAL';

export interface NoteVersionSummaryDto {
  id: string;
  noteId: string;
  kind: NoteVersionKind;
  label: string | null;
  name: string;
  size: number;
  creator: string;
  created: string;
  updated: string;
}

export interface NoteVersionDto extends NoteVersionSummaryDto {
  content: string | null;
  body: string | null;
}

export interface CreateNoteVersionDto {
  label?: string | null;
}
