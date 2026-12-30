import { CollectionRequestDto } from '@vuestra/backend/api';
import { TransactionDto } from './transaction';

export const TransferStatuses = ['PENDING', 'CONFIRMED'] as const;

export type TransferStatus = (typeof TransferStatuses)[number];

export const TransferStatusNames: Record<TransferStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
};

export interface TransferDto {
  id: string;
  status: TransferStatus;
  notes?: string;
  /** Missing if its account is not shared with the current user. */
  outflowTransaction?: TransactionDto | null;
  /** Missing if its account is not shared with the current user. */
  inflowTransaction?: TransactionDto | null;
  creator: string;
  created: string;
  updated: string;
}

export interface CreateTransferDto {
  fromAccountId: string;
  toAccountId: string;
  categoryId?: string | null;
  description: string;
  amount: number;
  /** Amount on the destination account, if it differs in currency. */
  toAmount?: number | null;
  notes?: string | null;
  /** Day of the transaction (`yyyy-MM-dd`). */
  date: string;
  /** Local time without a time zone (`HH:mm:ss`), if it is known. */
  time?: string | null;
}

export interface LinkTransferDto {
  outflowTransactionId: string;
  inflowTransactionId: string;
  notes?: string | null;
}

export interface MatchTransfersDto {
  since?: string | null;
}

export interface ConfirmTransferDto {
  notes?: string | null;
}

export interface TransferQueryParams extends CollectionRequestDto {
  status?: TransferStatus[];
  /** Only the transfer the transaction belongs to. */
  transactionId?: string;
}
