import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class IssuesApi {
  static readonly context = 'projects/issues';
  static readonly builder = new ApiUrlBuilder(IssuesApi.context);

  static readonly query = {
    base: () => IssuesApi.builder.query().build(),
  };
}
