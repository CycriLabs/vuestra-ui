export const TransactionKinds = [
  'STANDARD',
  'FUNDS_MOVEMENT',
  'CC_PAYMENT',
  'LOAN_PAYMENT',
  'ONE_TIME',
  'FEE',
  'INTEREST',
] as const;

export type TransactionKind = (typeof TransactionKinds)[number];

export const TransactionKindNames: Record<TransactionKind, string> = {
  STANDARD: 'Standard',
  FUNDS_MOVEMENT: 'Funds movement',
  CC_PAYMENT: 'Credit card payment',
  LOAN_PAYMENT: 'Loan payment',
  ONE_TIME: 'One-time',
  FEE: 'Fee',
  INTEREST: 'Interest',
};
