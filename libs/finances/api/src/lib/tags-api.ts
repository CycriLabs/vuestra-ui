import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class TagsApi {
  static readonly context = 'accounting/tags';
  static readonly builder = new ApiUrlBuilder(TagsApi.context);

  static readonly command = {
    base: () => TagsApi.builder.command().build(),
    tag: (id: string) => TagsApi.builder.command().build(id),
  };

  static readonly query = {
    base: () => TagsApi.builder.query().build(),
    tag: (id: string) => TagsApi.builder.query().build(id),
  };
}
