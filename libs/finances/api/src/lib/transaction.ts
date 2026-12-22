import { CategoryDto } from './category';
import { MerchantDto } from './merchant';
import { TransactionKind } from './transaction-kind';
import { TransactionStatus } from './transaction-status';

export interface TransactionItemDto {
  id: string;
  category?: CategoryDto;
  description?: string;
  amount: number;
  creator: string;
  created: string;
  updated: string;
}

export interface TransactionDto {
  id: string;
  accountId: string;
  kind: TransactionKind;
  status: TransactionStatus;
  category?: CategoryDto;
  merchant?: MerchantDto;
  description?: string;
  /** Negative amounts are outflows, positive amounts inflows. */
  amount: number;
  /** Day of the transaction (`yyyy-MM-dd`). */
  date: string;
  /** Local time without a time zone (`HH:mm:ss`), if it is known. */
  time?: string | null;
  currency: string;
  notes?: string;
  /** Excluded transactions count in balances, but not in reports and budgets. */
  excluded: boolean;
  /** Manually changed attributes that rules never overwrite. */
  lockedAttributes: string[];
  items: TransactionItemDto[];
  creator: string;
  created: string;
  updated: string;
}
