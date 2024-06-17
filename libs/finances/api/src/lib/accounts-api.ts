export class AccountsApi {
  static readonly base = 'accounting';

  static readonly accounts = () => `${AccountsApi.base}/accounts`;
}
