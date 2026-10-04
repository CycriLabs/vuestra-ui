import { TransactionKind } from './transaction-kind';
import { TransactionStatus } from './transaction-status';

export interface CreateTransactionItemDto {
  categoryId?: string | null;
  description?: string | null;
  amount: number;
}

export interface CreateTransactionDto {
  /** Defaults to STANDARD. */
  kind?: TransactionKind | null;
  status: TransactionStatus;
  categoryId?: string | null;
  description: string;
  amount: number;
  issueDate: string;
  notes?: string | null;
  excluded?: boolean;
  /** Item amounts must sum up to the transaction amount. */
  items?: CreateTransactionItemDto[];
}
