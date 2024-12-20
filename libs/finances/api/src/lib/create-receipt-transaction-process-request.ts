import { ProcessRequestDto } from '@eam-js/core/processes';

export interface CreateReceiptTransactionProcessRequestDto {
  attachment: FormData;
  payload: ProcessRequestDto<unknown>;
}
