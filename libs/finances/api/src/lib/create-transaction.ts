import { TransactionStatus } from './transaction-status';
import { TransactionType } from './transaction-type';

export interface CreateTransactionItemDto {
  category: string | null;
  description: string | null;
  amount: number;
}

export interface CreateTransactionDto {
  type: TransactionType;
  status: TransactionStatus;
  category: string;
  description: string;
  amount: number;
  issueDate: string;
  items: CreateTransactionItemDto[];
}
