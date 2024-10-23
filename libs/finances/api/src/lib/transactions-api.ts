import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class TransactionsApi {
  static readonly context = 'accounting/transactions';
  static readonly builder = new ApiUrlBuilder(TransactionsApi.context);

  static readonly query = {
    base: () => TransactionsApi.builder.query().build(),
  };
}
