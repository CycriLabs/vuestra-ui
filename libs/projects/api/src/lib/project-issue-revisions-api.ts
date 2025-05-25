import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class ProjectIssueRevisionsApi extends ApiUrlBuilder {
  static readonly context = 'projects';

  constructor() {
    super(ProjectIssueRevisionsApi.context);
  }

  get queries() {
    return {
      revisions: (slug: string, businessId: string) =>
        this.query().build(`${slug}/issues/${businessId}/revisions`),
    };
  }
}
