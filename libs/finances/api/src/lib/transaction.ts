import { CategoryDto } from './category';
import { TransactionStatus } from './transaction-status';
import { TransactionType } from './transaction-type';

export interface TransactionItemDto {
  id: string;
  category?: CategoryDto;
  description: string;
  amount: number;
  creator: string;
  created: string;
  updated: string;
}

export interface TransactionDto {
  id: string;
  accountId: string;
  type: TransactionType;
  status: TransactionStatus;
  category?: CategoryDto;
  description?: string;
  amount: number;
  issueDate: string;
  items: TransactionItemDto[];
  creator: string;
  created: string;
  updated: string;
}
