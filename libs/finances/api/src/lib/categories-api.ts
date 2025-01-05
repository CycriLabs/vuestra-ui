import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class CategoriesApi {
  static readonly context = 'accounting/categories';
  static readonly builder = new ApiUrlBuilder(CategoriesApi.context);

  static readonly command = {
    base: () => CategoriesApi.builder.command().build(),
    category: (id: string) => CategoriesApi.builder.command().build(id),
  };

  static readonly query = {
    base: () => CategoriesApi.builder.query().build(),
    category: (id: string) => CategoriesApi.builder.query().build(id),
  };
}
