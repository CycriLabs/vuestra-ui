import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class MerchantsApi {
  static readonly context = 'accounting/merchants';
  static readonly builder = new ApiUrlBuilder(MerchantsApi.context);

  static readonly command = {
    base: () => MerchantsApi.builder.command().build(),
    merchant: (id: string) => MerchantsApi.builder.command().build(id),
  };

  static readonly query = {
    base: () => MerchantsApi.builder.query().build(),
    merchant: (id: string) => MerchantsApi.builder.query().build(id),
  };
}
