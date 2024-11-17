import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class BlogApi {
  static readonly context = 'blog/posts';
  static readonly builder = new ApiUrlBuilder(BlogApi.context);

  static readonly command = {
    postComments: (slug: string) =>
      BlogApi.builder.command().build(`${slug}/comments`),
  };

  static readonly query = {
    base: () => BlogApi.builder.query().build(),
    post: (slug: string) => BlogApi.builder.query().build(slug),
    postComments: (slug: string) =>
      BlogApi.builder.query().build(`${slug}/comments`),
  };
}
