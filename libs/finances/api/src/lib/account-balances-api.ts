import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class AccountBalancesApi {
  static readonly context = 'accounting/accounts';
  static readonly builder = new ApiUrlBuilder(AccountBalancesApi.context);

  static readonly query = {
    base: (accountId: string) =>
      AccountBalancesApi.builder.query().build(`${accountId}/balances`),
  };
}
