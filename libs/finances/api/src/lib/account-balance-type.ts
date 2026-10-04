export const AccountBalanceTypes = ['CASH', 'NON_CASH', 'INVESTMENT'] as const;

export type AccountBalanceType = (typeof AccountBalanceTypes)[number];

export const AccountBalanceTypeNames: Record<AccountBalanceType, string> = {
  CASH: 'Cash',
  NON_CASH: 'Non-cash',
  INVESTMENT: 'Investment',
};
