import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class AccountsApi extends ApiUrlBuilder {
  static readonly context = 'accounting/accounts';

  constructor() {
    super(AccountsApi.context);
  }

  get commands() {
    return {
      base: () => this.command().build(),
      account: (id: string) => this.command().build(id),
      transactions: (accountId: string) =>
        this.command().build(`${accountId}/transactions`),
      discardDraftTransaction: (accountId: string) =>
        this.command().build(
          `${accountId}/transactions/discard-draft-transaction`
        ),
      applyDraftTransaction: (accountId: string) =>
        this.command().build(
          `${accountId}/transactions/apply-draft-transaction`
        ),
      receiptTransactions: (accountId: string) =>
        this.command().build(`${accountId}/transactions/receipt-transaction`),
      attachReceipt: (accountId: string) =>
        this.command()
          .path(accountId, 'transactions', 'attach-receipt')
          .build(),
    };
  }

  get queries() {
    return {
      base: () => this.query().build(),
      account: (id: string) => this.query().build(id),
      transactions: (accountId: string) =>
        this.query().build(`${accountId}/transactions`),
      transactionsData: (accountId: string) =>
        this.query().build(`${accountId}/transactions/data`),
    };
  }
}
