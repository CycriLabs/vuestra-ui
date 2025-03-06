import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class AccountsApi {
  static readonly context = 'accounting/accounts';
  static readonly builder = new ApiUrlBuilder(AccountsApi.context);

  static readonly command = {
    base: () => AccountsApi.builder.command().build(),
    account: (id: string) => AccountsApi.builder.command().build(id),
    transactions: (accountId: string) =>
      AccountsApi.builder.command().build(`${accountId}/transactions`),
    receiptTransactions: (accountId: string) =>
      AccountsApi.builder
        .command()
        .build(`${accountId}/transactions/receipt-transaction`),
  };

  static readonly query = {
    base: () => AccountsApi.builder.query().build(),
    account: (id: string) => AccountsApi.builder.query().build(id),
    transactionsData: (accountId: string) =>
      AccountsApi.builder.command().build(`${accountId}/transactions/data`),
  };
}
