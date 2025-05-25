import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class IssuesApi extends ApiUrlBuilder {
  static readonly context = 'projects/issues';

  constructor() {
    super(IssuesApi.context);
  }

  get queries() {
    return {
      base: () => this.query().build(),
    };
  }
}
