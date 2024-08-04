export enum TransactionType {
  CREDIT = 'CREDIT',
  DEBIT = 'DEBIT',
}

export const TransactionTypeNames = {
  [TransactionType.CREDIT]: 'Credit',
  [TransactionType.DEBIT]: 'Debit',
};
