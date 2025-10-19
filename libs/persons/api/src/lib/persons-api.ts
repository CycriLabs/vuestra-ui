import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class PersonsApi extends ApiUrlBuilder {
  static readonly context = 'persons';

  constructor() {
    super(PersonsApi.context);
  }

  get commands() {
    return {
      base: () => this.command(),
      person: () => this.commands.base().build(),
    };
  }

  get queries() {
    return {
      base: () => this.query(),
      persons: () => this.queries.base().build(),
      person: (id: string) => this.queries.base().path(id).build(),
    };
  }
}
