import { CollectionRequestDto } from '@eam-js/core/http';
import { AttachmentStatus } from './attachment-status';

export interface AttachmentsFilterParamDto extends CollectionRequestDto {
  businessModule?: string;
  businessType?: string;
  businessIdentifier?: string;
  status?: AttachmentStatus;
}
