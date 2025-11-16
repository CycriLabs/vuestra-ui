import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class UsersApi extends ApiUrlBuilder {
  static readonly context = 'profile';

  constructor() {
    super(UsersApi.context);
  }

  get queries() {
    return {
      base: () => this.query(),
      me: () => this.queries.base().path('me').build(),
    };
  }
}
