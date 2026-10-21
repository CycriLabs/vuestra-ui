/**
 * A file attached to a project or an issue.
 */
export interface ProjectAttachmentDto {
  id: string;
  displayName: string;
  originalName: string;
  mimeType: string;
  size: number;
  creator: string;
  created: string;
}
