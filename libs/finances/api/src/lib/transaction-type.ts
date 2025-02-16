export enum TransactionType {
  PAYMENT = 'PAYMENT',
  PURCHASE = 'PURCHASE',
  TRANSFER = 'TRANSFER',
}

export const TransactionTypeNames = {
  [TransactionType.PAYMENT]: 'Payment',
  [TransactionType.PURCHASE]: 'Purchase',
  [TransactionType.TRANSFER]: 'Transfer',
};
