export enum TransactionStatus {
  DRAFT = 'DRAFT',
  FINAL = 'FINAL',
}

export const TransactionStatusNames = {
  [TransactionStatus.DRAFT]: 'Draft',
  [TransactionStatus.FINAL]: 'Final',
};
