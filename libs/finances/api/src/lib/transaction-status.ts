export const TransactionStatuses = ['DRAFT', 'FINAL', 'DISCARD'] as const;

export type TransactionStatus = (typeof TransactionStatuses)[number];

export const TransactionStatusNames: Record<TransactionStatus, string> = {
  DRAFT: 'Draft',
  FINAL: 'Final',
  DISCARD: 'Discarded',
};
