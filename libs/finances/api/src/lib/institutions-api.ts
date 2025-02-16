import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class InstitutionsApi {
  static readonly context = 'accounting/institutions';
  static readonly builder = new ApiUrlBuilder(InstitutionsApi.context);

  static readonly command = {
    base: () => InstitutionsApi.builder.command().build(),
    institution: (id: string) => InstitutionsApi.builder.command().build(id),
  };

  static readonly query = {
    base: () => InstitutionsApi.builder.query().build(),
    institution: (id: string) => InstitutionsApi.builder.query().build(id),
  };
}
