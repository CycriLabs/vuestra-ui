import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class ProjectIssueRevisionsApi {
  static readonly context = 'projects';
  static readonly builder = new ApiUrlBuilder(ProjectIssueRevisionsApi.context);

  static readonly query = {
    revisions: (slug: string, businessId: string) =>
      ProjectIssueRevisionsApi.builder
        .query()
        .build(`${slug}/issues/${businessId}/revisions`),
  };
}
