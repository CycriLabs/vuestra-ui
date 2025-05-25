import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class TransactionsApi extends ApiUrlBuilder {
  static readonly context = 'accounting/transactions';

  constructor() {
    super(TransactionsApi.context);
  }

  get queries() {
    return {
      base: () => this.query().build(),
    };
  }
}
