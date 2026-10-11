/**
 * Attributes of a transaction that do not affect balances. Amount, date and
 * status are corrected with counter bookings instead.
 */
export interface UpdateTransactionDto {
  categoryId?: string;
  merchantId?: string;
  /** Removes the category; a missing `categoryId` leaves it unchanged. */
  clearCategory?: boolean;
  /** Removes the merchant; a missing `merchantId` leaves it unchanged. */
  clearMerchant?: boolean;
}
