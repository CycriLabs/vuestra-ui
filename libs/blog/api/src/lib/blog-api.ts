export class BlogApi {
  static readonly QUERY_POSTS = '{api}/business/query/blog/posts';
  static readonly QUERY_POST = '{api}/business/query/blog/posts/{slug}';
  static readonly QUERY_COMMENTS =
    '{api}/business/query/blog/posts/{slug}/comments';

  static readonly COMMAND_CREATE_COMMENT =
    '{api}/business/command/blog/posts/{slug}/comments';
}
