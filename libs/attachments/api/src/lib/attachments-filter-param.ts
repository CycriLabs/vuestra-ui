import { CollectionRequestDto } from '@vuestra/backend/api';
import { AttachmentStatus } from './attachment-status';

export interface AttachmentsFilterParamDto extends CollectionRequestDto {
  businessModule?: string;
  businessType?: string;
  businessIdentifier?: string;
  status?: AttachmentStatus;
}
