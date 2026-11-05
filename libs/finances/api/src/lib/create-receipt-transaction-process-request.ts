import { ProcessRequestDto } from '@vuestra/backend/api';

export interface CreateReceiptTransactionDto {
  mimeType: string;
  name: string;
}

export interface AttachReceiptDto {
  transactionId: string;
  mimeType: string;
  name: string;
}

export interface CreateReceiptTransactionProcessRequestDto {
  attachment: FormData;
  payload: ProcessRequestDto<CreateReceiptTransactionDto>;
}
