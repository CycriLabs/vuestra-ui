export interface NoteAssetDto {
  id: string;
  noteId: string;
  fileName: string;
  mimeType: string;
  size: number;
  created: string;
}

export interface CreateNoteAssetDto {
  fileName: string;
  mimeType: string;
}
