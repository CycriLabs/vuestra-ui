import { TransactionStatus } from './transaction-status';
import { TransactionType } from './transaction-type';

export interface CreateTransactionItemDto {
  categoryId: string | null;
  description: string | null;
  amount: number;
}

export interface CreateTransactionDto {
  type: TransactionType;
  status: TransactionStatus;
  categoryId: string | null;
  description: string;
  amount: number;
  issueDate: string;
  items: CreateTransactionItemDto[];
}
