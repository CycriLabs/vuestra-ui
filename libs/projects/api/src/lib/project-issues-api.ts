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
      issues: (projectSlug: string) =>
        this.command().path(projectSlug, 'issues').build(),
      projectIssues: (projectSlug: string, businessId: string) =>
        this.command().path(projectSlug, 'issues', businessId).build(),
      comments: (projectSlug: string, businessId: string) =>
        this.command().build(`${projectSlug}/issues/${businessId}/comments`),
    };
  }

  get queries() {
    return {
      issues: (projectSlug: string) =>
        this.query().path(projectSlug, 'issues').build(),
      projectIssues: (projectSlug: string, businessId: string) =>
        this.query().path(projectSlug, 'issues', businessId).build(),
      relationships: (projectSlug: string, businessId: string) =>
        this.query().build(`${projectSlug}/issues/${businessId}/relationships`),
      revisions: (projectSlug: string, businessId: string) =>
        this.query().build(`${projectSlug}/issues/${businessId}/revisions`),
      comments: (projectSlug: string, businessId: string) =>
        this.query().build(`${projectSlug}/issues/${businessId}/comments`),
    };
  }
}
