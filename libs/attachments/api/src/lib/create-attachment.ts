export interface CreateAttachmentDto {
  displayName: string;
  mimeType: string;
  /** Name of the uploaded file; the backend falls back to the display name. */
  originalName?: string;
}
