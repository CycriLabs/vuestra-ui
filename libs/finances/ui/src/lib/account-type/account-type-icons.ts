import { AccountType } from '@vuestra/finances/api';

export const AccountTypeIcons: Record<AccountType, string> = {
  DEPOSITORY: 'account_balance',
  INVESTMENT: 'trending_up',
  CRYPTO: 'currency_bitcoin',
  PROPERTY: 'home',
  VEHICLE: 'directions_car',
  OTHER_ASSET: 'category',
  CREDIT_CARD: 'credit_card',
  LOAN: 'request_quote',
  OTHER_LIABILITY: 'receipt_long',
};
