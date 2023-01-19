export class BlogApi {
  static readonly base = 'blog';

  static readonly posts = () => `${BlogApi.base}/posts`;
  static readonly comments = (slug: string) =>
    `${BlogApi.base}/${slug}/comments`;
}
