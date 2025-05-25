import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class AccountBalancesApi extends ApiUrlBuilder {
  static readonly context = 'accounting/accounts';

  constructor() {
    super(AccountBalancesApi.context);
  }

  get queries() {
    return {
      base: (accountId: string) => this.query().build(`${accountId}/balances`),
    };
  }
}
