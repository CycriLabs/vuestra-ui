import { ProcessRequestDto } from '@eam-js/backend/api';

export interface CreateReceiptTransactionProcessRequestDto {
  attachment: FormData;
  payload: ProcessRequestDto<unknown>;
}
