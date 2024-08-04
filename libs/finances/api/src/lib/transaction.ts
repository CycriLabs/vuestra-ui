import { TransactionType } from './transaction-type';

export interface TransactionItemDto {
  id: string;
  category: string;
  description: string;
  amount: number;
  creator: string;
  created: string;
  updated: string;
}

export interface TransactionDto {
  id: string;
  type: TransactionType;
  category: string;
  description?: string;
  amount: number;
  issueDate: string;
  items: TransactionItemDto[];
  creator: string;
  created: string;
  updated: string;
}
