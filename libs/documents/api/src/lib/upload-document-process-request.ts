import { CreateAttachmentDto } from '@eam-js/attachments/api';
import { ProcessRequestDto } from '@eam-js/core/processes';

export interface UploadDocumentProcessRequestDto {
  attachment: FormData;
  payload: ProcessRequestDto<CreateAttachmentDto>;
}
