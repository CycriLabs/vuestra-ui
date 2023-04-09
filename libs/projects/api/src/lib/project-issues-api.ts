export class ProjectIssuesApi {
  static readonly base = 'projects';

  static readonly issues = (slug: string) =>
    `${ProjectIssuesApi.base}/${slug}/issues`;
  static readonly projectIssues = (slug: string, businessId: string) =>
    `${ProjectIssuesApi.base}/${slug}/issues/${businessId}`;
}
