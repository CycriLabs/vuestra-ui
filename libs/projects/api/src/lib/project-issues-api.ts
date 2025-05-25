import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class ProjectIssuesApi extends ApiUrlBuilder {
  static readonly context = 'projects';

  constructor() {
    super(ProjectIssuesApi.context);
  }

  get commands() {
    return {
      issues: (slug: string) => this.command().path(slug, 'issues').build(),
      projectIssues: (slug: string, businessId: string) =>
        this.command().path(slug, 'issues', businessId).build(),
    };
  }

  get queries() {
    return {
      issues: (slug: string) => this.query().path(slug, 'issues').build(),
      projectIssues: (slug: string, businessId: string) =>
        this.query().path(slug, 'issues', businessId).build(),
    };
  }
}
