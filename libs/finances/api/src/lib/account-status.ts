export const AccountStatuses = ['ACTIVE', 'INACTIVE', 'CLOSED'] as const;

export type AccountStatus = (typeof AccountStatuses)[number];

export const AccountStatusNames: Record<AccountStatus, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  CLOSED: 'Closed',
};
