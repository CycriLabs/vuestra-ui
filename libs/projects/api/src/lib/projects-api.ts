import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class ProjectsApi extends ApiUrlBuilder {
  static readonly context = 'projects';

  constructor() {
    super(ProjectsApi.context);
  }

  get commands() {
    return {
      base: () => this.command(),
      projects: () => this.commands.base().build(),
      project: (slug: string) => this.commands.base().build(slug),
    };
  }

  get queries() {
    return {
      base: () => this.query(),
      projects: () => this.queries.base().build(),
      project: (slug: string) => this.queries.base().build(slug),
      projectAssignees: (slug: string) =>
        this.queries.base().path(slug).path('assignees').build(),
    };
  }
}
