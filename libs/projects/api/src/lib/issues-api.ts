import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class IssuesApi extends ApiUrlBuilder {
  static readonly context = 'projects/issues';

  constructor() {
    super(IssuesApi.context);
  }

  get commands() {
    return {
      base: () => this.command(),
      bulkDelete: () => this.commands.base().path('bulk-delete').build(),
    };
  }

  get queries() {
    return {
      base: () => this.query(),
      read: () => this.queries.base().build(),
      readOne: (id: string) => this.queries.base().path(id).build(),
      readChildren: (parentId: string) =>
        this.queries.base().path(parentId).path('children').build(),
    };
  }
}
