import { AccountBalanceType } from './account-balance-type';
import { AccountClassification } from './account-classification';

export const AccountTypes = [
  'DEPOSITORY',
  'INVESTMENT',
  'CRYPTO',
  'PROPERTY',
  'VEHICLE',
  'OTHER_ASSET',
  'CREDIT_CARD',
  'LOAN',
  'OTHER_LIABILITY',
] as const;

export type AccountType = (typeof AccountTypes)[number];

export const AccountTypeNames: Record<AccountType, string> = {
  DEPOSITORY: 'Depository',
  INVESTMENT: 'Investment',
  CRYPTO: 'Crypto',
  PROPERTY: 'Property',
  VEHICLE: 'Vehicle',
  OTHER_ASSET: 'Other asset',
  CREDIT_CARD: 'Credit card',
  LOAN: 'Loan',
  OTHER_LIABILITY: 'Other liability',
};

/**
 * Classification and balance type derived from the account type, mirroring the
 * backend's `AccountType` enum.
 */
export const AccountTypeTraits: Record<
  AccountType,
  { classification: AccountClassification; balanceType: AccountBalanceType }
> = {
  DEPOSITORY: {
    classification: 'ASSET',
    balanceType: 'CASH',
  },
  INVESTMENT: {
    classification: 'ASSET',
    balanceType: 'INVESTMENT',
  },
  CRYPTO: {
    classification: 'ASSET',
    balanceType: 'INVESTMENT',
  },
  PROPERTY: {
    classification: 'ASSET',
    balanceType: 'NON_CASH',
  },
  VEHICLE: {
    classification: 'ASSET',
    balanceType: 'NON_CASH',
  },
  OTHER_ASSET: {
    classification: 'ASSET',
    balanceType: 'NON_CASH',
  },
  CREDIT_CARD: {
    classification: 'LIABILITY',
    balanceType: 'CASH',
  },
  LOAN: {
    classification: 'LIABILITY',
    balanceType: 'NON_CASH',
  },
  OTHER_LIABILITY: {
    classification: 'LIABILITY',
    balanceType: 'NON_CASH',
  },
};
