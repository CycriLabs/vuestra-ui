import {
  AccountClassification,
  AccountClassifications,
  AccountDto,
} from '@vuestra/finances/api';

export interface AccountGroup {
  classification: AccountClassification;
  accounts: AccountDto[];
  /** Sum of all balances; `null` if the accounts have different currencies. */
  total: number | null;
  currency: string | null;
}

/**
 * Groups the accounts by classification (assets first), omitting empty groups.
 */
export function groupAccounts(accounts: AccountDto[]): AccountGroup[] {
  return AccountClassifications.map(classification => {
    const members = accounts.filter(
      account => account.classification === classification
    );
    const currencies = new Set(members.map(account => account.currency));
    const currency = currencies.size === 1 ? [...currencies][0] : null;

    return {
      classification,
      accounts: members,
      total: currency
        ? members.reduce((sum, account) => sum + (account.balance ?? 0), 0)
        : null,
      currency,
    };
  }).filter(group => group.accounts.length > 0);
}
