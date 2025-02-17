export interface AccountBalanceEntryDto {
  id: string;
  balance: number;
  change: number;
  accountId: string;
  transactionId: string;
  creator: string;
  created: string;
  updated: string;
}
