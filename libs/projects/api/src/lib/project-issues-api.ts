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
      base: (projectSlug: string) =>
        this.command().path(projectSlug).path('issues'),
      issues: (projectSlug: string) => this.commands.base(projectSlug).build(),
      projectIssues: (projectSlug: string, businessId: string) =>
        this.commands.base(projectSlug).path(businessId).build(),
      relationships: (projectSlug: string, businessId: string) =>
        this.commands.base(projectSlug).path(businessId).path('relationships'),
      createRelationship: (projectSlug: string, businessId: string) =>
        this.commands
          .relationships(projectSlug, businessId)
          .path('create')
          .build(),
      removeRelationship: (projectSlug: string, businessId: string) =>
        this.commands
          .relationships(projectSlug, businessId)
          .path('remove')
          .build(),
      comments: (projectSlug: string, businessId: string) =>
        this.commands
          .base(projectSlug)
          .path(businessId)
          .path('comments')
          .build(),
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
