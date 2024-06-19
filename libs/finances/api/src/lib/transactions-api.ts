export class TransactionsApi {
  static readonly base = 'accounting';

  static readonly transactions = () => `${TransactionsApi.base}/transactions`;
}
