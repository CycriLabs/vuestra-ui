export class ProjectIssueRevisionsApi {
  static readonly base = 'projects';

  static readonly revisions = (slug: string, businessId: string) =>
    `${ProjectIssueRevisionsApi.base}/${slug}/issues/${businessId}/revisions`;
}
