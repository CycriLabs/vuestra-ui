import { AttachmentStatus } from './attachment-status';

export interface AttachmentDto {
  id: string;
  displayName: string;
  originalName: string;
  fileType: string;
  size: number;
  businessModule: string;
  businessType: string;
  businessIdentifier: string;
  status: AttachmentStatus;
  creator: string;
  created: string;
  updated: string;
}
