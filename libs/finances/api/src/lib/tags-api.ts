import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class TagsApi extends ApiUrlBuilder {
  static readonly context = 'accounting/tags';

  constructor() {
    super(TagsApi.context);
  }

  get commands() {
    return {
      base: () => this.command().build(),
      tag: (id: string) => this.command().build(id),
    };
  }

  get queries() {
    return {
      base: () => this.query().build(),
      tag: (id: string) => this.query().build(id),
    };
  }
}
