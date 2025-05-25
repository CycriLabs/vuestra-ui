import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class MerchantsApi extends ApiUrlBuilder {
  static readonly context = 'accounting/merchants';

  constructor() {
    super(MerchantsApi.context);
  }

  get commands() {
    return {
      base: () => this.command().build(),
      merchant: (id: string) => this.command().build(id),
    };
  }

  get queries() {
    return {
      base: () => this.query().build(),
      merchant: (id: string) => this.query().build(id),
    };
  }
}
