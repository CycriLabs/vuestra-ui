export class ProjectIssuesApi {
  static readonly base = 'projects';

  static readonly issues = (slug: string) =>
    `${ProjectIssuesApi.base}/${slug}/issues`;
}
