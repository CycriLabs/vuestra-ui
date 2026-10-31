/**
 * Debit and credit of all transactions matching a filter, regardless of paging. Both amounts are
 * positive totals in the reporting currency.
 */
export interface TransactionTotalsDto {
  currency: string;
  /** Sum of the outgoing (negative) amounts. */
  debit: number;
  /** Sum of the incoming (positive) amounts. */
  credit: number;
}
