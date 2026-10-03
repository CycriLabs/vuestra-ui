import { CreateAttachmentDto } from '@eam-js/attachments/api';
import { ProcessRequestDto } from '@eam-js/backend/api';

export interface UploadDocumentProcessRequestDto {
  attachment: FormData;
  payload: ProcessRequestDto<CreateAttachmentDto>;
}
