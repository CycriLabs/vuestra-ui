import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class ProjectMilestonesApi extends ApiUrlBuilder {
  static readonly context = 'projects';

  constructor() {
    super(ProjectMilestonesApi.context);
  }

  get commands() {
    return {
      base: (projectSlug: string) => this.command().path(projectSlug),
      milestones: (projectSlug: string) =>
        this.commands.base(projectSlug).path('milestones').build(),
      milestone: (projectSlug: string, businessId: string) =>
        this.commands.base(projectSlug).path('milestones', businessId).build(),
    };
  }

  get queries() {
    return {
      base: (projectSlug: string) => this.query().path(projectSlug),
      milestones: (projectSlug: string) =>
        this.queries.base(projectSlug).path('milestones').build(),
      milestone: (projectSlug: string, businessId: string) =>
        this.queries.base(projectSlug).path('milestones', businessId).build(),
    };
  }
}
