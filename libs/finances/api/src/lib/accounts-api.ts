import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class AccountsApi {
  static readonly context = 'accounting/accounts';
  static readonly builder = new ApiUrlBuilder(AccountsApi.context);

  static readonly command = {
    base: () => AccountsApi.builder.command().build(),
    account: (id: string) => AccountsApi.builder.command().build(id),
    transactions: (accountId: string) =>
      AccountsApi.builder.command().build(`${accountId}/transactions`),
    discardDraftTransaction: (accountId: string) =>
      AccountsApi.builder
        .command()
        .build(`${accountId}/transactions/discard-draft-transaction`),
    applyDraftTransaction: (accountId: string) =>
      AccountsApi.builder
        .command()
        .build(`${accountId}/transactions/apply-draft-transaction`),
    receiptTransactions: (accountId: string) =>
      AccountsApi.builder
        .command()
        .build(`${accountId}/transactions/receipt-transaction`),
  };

  static readonly query = {
    base: () => AccountsApi.builder.query().build(),
    account: (id: string) => AccountsApi.builder.query().build(id),
    transactions: (accountId: string) =>
      AccountsApi.builder.query().build(`${accountId}/transactions`),
    transactionsData: (accountId: string) =>
      AccountsApi.builder.query().build(`${accountId}/transactions/data`),
  };
}
