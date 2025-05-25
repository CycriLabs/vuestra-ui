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
      base: () => this.command().build(),
      project: (slug: string) => this.command().build(slug),
    };
  }

  get queries() {
    return {
      base: () => this.query().build(),
      project: (slug: string) => this.query().build(slug),
    };
  }
}
