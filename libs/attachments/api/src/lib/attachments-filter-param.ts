import { AttachmentStatus } from './attachment-status';

export interface AttachmentsFilterParamDto {
  businessModule?: string;
  businessType?: string;
  businessIdentifier?: string;
  status?: AttachmentStatus;
}
