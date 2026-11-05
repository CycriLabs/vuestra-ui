import { CollectionRequestDto } from '@vuestra/backend/api';
import { TransactionStatus } from './transaction-status';

export interface TransactionQueryParams extends CollectionRequestDto {
  startDate?: string;
  endDate?: string;
  status?: TransactionStatus[];
  /** Category IDs or `uncategorized`. */
  category?: string[];
  description?: string;
}
