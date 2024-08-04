export class AccountTransactionsApi {
  static readonly base = 'accounting';

  static readonly transactions = (accountId: string) =>
    `${AccountTransactionsApi.base}/accounts/${accountId}/transactions`;
}
