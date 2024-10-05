import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class ProjectIssuesApi {
  static readonly context = 'projects';
  static readonly builder = new ApiUrlBuilder(ProjectIssuesApi.context);

  static readonly command = {
    issues: (slug: string) =>
      ProjectIssuesApi.builder.command().build(`${slug}/issues`),
    projectIssues: (slug: string, businessId: string) =>
      ProjectIssuesApi.builder.command().build(`${slug}/issues/${businessId}`),
  };

  static readonly query = {
    issues: (slug: string) =>
      ProjectIssuesApi.builder.query().build(`${slug}/issues`),
    projectIssues: (slug: string, businessId: string) =>
      ProjectIssuesApi.builder.query().build(`${slug}/issues/${businessId}`),
  };
}
