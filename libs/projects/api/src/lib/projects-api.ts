import { ApiUrlBuilder } from '@eam-js/core/data-access';

export class ProjectsApi {
  static readonly context = 'projects';
  static readonly builder = new ApiUrlBuilder(ProjectsApi.context);

  static readonly command = {
    base: () => ProjectsApi.builder.command().build(),
    project: (slug: string) => ProjectsApi.builder.command().build(slug),
  };

  static readonly query = {
    base: () => ProjectsApi.builder.query().build(),
    project: (slug: string) => ProjectsApi.builder.query().build(slug),
  };
}
