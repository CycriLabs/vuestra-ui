/**
 * Corrections of a draft transaction. Missing fields, and items that are not
 * listed, stay unchanged.
 */
export interface UpdateDraftTransactionDto {
  transactionId: string;
  /** Day of the transaction (`yyyy-MM-dd`). */
  date?: string;
  /** Negative for an expense. A single item that is not listed gets it too. */
  amount?: number;
  description?: string;
  items?: UpdateDraftTransactionItemDto[];
}

export interface UpdateDraftTransactionItemDto {
  id: string;
  amount: number;
}
